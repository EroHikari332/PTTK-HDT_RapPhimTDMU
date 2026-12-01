/**
 * ============================================================
 * SQL_DB.JS - Tầng kết nối & đồng bộ SQL Server cho Rạp TDMU
 * Sử dụng Windows Authentication qua mssql/msnodesqlv8
 * Đồng bộ trực tiếp với 22 bảng trong CSDL RapTDMU
 * ============================================================
 */

'use strict';

const crypto = require('crypto');
const sql = require('mssql/msnodesqlv8');

const SQL_SERVER = process.env.SQL_SERVER || 'localhost';
const SQL_DATABASE = process.env.SQL_DATABASE || 'RapTDMU';

const CONNECTION_STRINGS = [
  `Driver={ODBC Driver 18 for SQL Server};Server=${SQL_SERVER};Database=${SQL_DATABASE};Trusted_Connection=yes;TrustServerCertificate=yes;`,
  `Driver={ODBC Driver 17 for SQL Server};Server=${SQL_SERVER};Database=${SQL_DATABASE};Trusted_Connection=yes;TrustServerCertificate=yes;`,
  `Driver={SQL Server};Server=${SQL_SERVER};Database=${SQL_DATABASE};Trusted_Connection=yes;`
];

let pool = null;
let writeQueue = Promise.resolve();

function enqueueWrite(fn) {
  const next = writeQueue.then(fn, fn);
  writeQueue = next.catch(() => {});
  return next;
}

function sha256(str) {
  return crypto.createHash('sha256').update(String(str || '')).digest('hex');
}

function getLocalDateStr(offsetDays = 0) {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function pad2(n) {
  return String(n).padStart(2, '0');
}

function formatSqlDate(d) {
  if (!d) return '';
  const dt = d instanceof Date ? d : new Date(d);
  if (isNaN(dt.getTime())) return String(d).slice(0, 10);
  return `${dt.getFullYear()}-${pad2(dt.getMonth() + 1)}-${pad2(dt.getDate())}`;
}

function formatSqlTime(d) {
  if (!d) return '00:00';
  const dt = d instanceof Date ? d : new Date(d);
  if (isNaN(dt.getTime())) {
    const m = String(d).match(/(\d{1,2}:\d{2})/);
    return m ? m[1] : '00:00';
  }
  return `${pad2(dt.getHours())}:${pad2(dt.getMinutes())}`;
}

function formatSqlDateTime(d) {
  if (!d) return '';
  const dt = d instanceof Date ? d : new Date(d);
  if (isNaN(dt.getTime())) return String(d);
  return `${formatSqlDate(dt)} ${formatSqlTime(dt)}:${pad2(dt.getSeconds())}`;
}

function parseLocalDateTime(dateStr, timeStr) {
  const d = /^\d{4}-\d{2}-\d{2}$/.test(dateStr || '') ? dateStr : getLocalDateStr(1);
  const m = String(timeStr || '00:00').match(/(\d{1,2}):(\d{2})/);
  const hh = m ? m[1].padStart(2, '0') : '00';
  const mm = m ? m[2].padStart(2, '0') : '00';
  return new Date(`${d}T${hh}:${mm}:00`);
}

async function getPool() {
  if (pool && pool.connected) return pool;
  let lastErr = null;
  for (const cs of CONNECTION_STRINGS) {
    try {
      const p = new sql.ConnectionPool({ connectionString: cs });
      await p.connect();
      pool = p;
      return pool;
    } catch (err) {
      lastErr = err;
    }
  }
  throw lastErr || new Error('Không thể kết nối SQL Server');
}

async function getAppConfig(p, key, fallback = null) {
  const res = await p.request()
    .input('k', sql.VarChar(50), key)
    .query('SELECT cfg_val FROM app_config WHERE cfg_key = @k');
  if (!res.recordset.length) return fallback;
  try {
    return JSON.parse(res.recordset[0].cfg_val);
  } catch (e) {
    return res.recordset[0].cfg_val;
  }
}

async function setAppConfig(p, key, val) {
  const str = typeof val === 'string' ? val : JSON.stringify(val);
  await p.request()
    .input('k', sql.VarChar(50), key)
    .input('v', sql.NVarChar(sql.MAX), str)
    .query(`
      IF EXISTS (SELECT 1 FROM app_config WHERE cfg_key = @k)
        UPDATE app_config SET cfg_val = @v, updated_at = GETDATE() WHERE cfg_key = @k
      ELSE
        INSERT INTO app_config (cfg_key, cfg_val) VALUES (@k, @v)
    `);
}

async function bumpSyncVersion(p) {
  const cur = Number(await getAppConfig(p, 'sync_version', 1)) || 1;
  const next = cur + 1;
  await setAppConfig(p, 'sync_version', String(next));
  return next;
}

function buildSeedDataForSql() {
  const todayStr = getLocalDateStr(0);
  const tomorrowStr = getLocalDateStr(1);

  const phims = [
    { ma_phim: 1, ten_phim: 'Đất Rừng Phương Nam', thoi_luong: 110, do_tuoi: 'T13', the_loais: [7, 1], quoc_gia: 'Việt Nam', diem: 8.1, dao_dien: 'Nguyễn Quang Dũng', dien_vien: 'Hạo Khang, Tuấn Trần, Trấn Thành, Hồng Ánh', mo_ta: 'Hành trình phiêu lưu tìm cha của cậu bé An cùng người dân Nam Bộ kiên cường trong phong trào kháng chiến.', poster_url: '', trailer_url: 'https://www.youtube.com/embed/TcMBFSGVi1c', ngay_khoi_chieu: '2026-11-18', trang_thai: 'DangChieu' },
    { ma_phim: 2, ten_phim: 'Mai', thoi_luong: 131, do_tuoi: 'T18', the_loais: [4, 7], quoc_gia: 'Việt Nam', diem: 7.6, dao_dien: 'Trấn Thành', dien_vien: 'Phương Anh Đào, Tuấn Trần, Uyển Ân', mo_ta: 'Câu chuyện tình yêu đầy trắc trở giữa Mai - người phụ nữ nhiều tổn thương và Dương - chàng trai trẻ lãng tử đào hoa.', poster_url: '', trailer_url: 'https://www.youtube.com/embed/LEjhY15eCx0', ngay_khoi_chieu: '2026-11-15', trang_thai: 'DangChieu' },
    { ma_phim: 3, ten_phim: 'Lật Mặt 7: Một Điều Ước', thoi_luong: 138, do_tuoi: 'P', the_loais: [7, 8], quoc_gia: 'Việt Nam', diem: 8.4, dao_dien: 'Lý Hải', dien_vien: 'Thanh Hiền, Trương Minh Cường, Đinh Y Nhung', mo_ta: 'Một câu chuyện cảm động và chân thực về sự hy sinh vô bờ bến của người mẹ già một mình nuôi đàn con khôn lớn.', poster_url: '', trailer_url: 'https://www.youtube.com/embed/73_1biulkYk', ngay_khoi_chieu: '2026-11-10', trang_thai: 'DangChieu' },
    { ma_phim: 4, ten_phim: 'Avatar 3: Lửa Và Tro Tàn', thoi_luong: 165, do_tuoi: 'T13', the_loais: [1, 6], quoc_gia: 'Mỹ', diem: 8.8, dao_dien: 'James Cameron', dien_vien: 'Sam Worthington, Zoe Saldana', mo_ta: 'Hành trình tiếp theo của Jake Sully khi khám phá bộ tộc Tro Tàn - tộc Na\'vi hiếu chiến tại vùng núi lửa Pandora.', poster_url: '', trailer_url: 'https://www.youtube.com/embed/TcMBFSGVi1c', ngay_khoi_chieu: '2026-12-25', trang_thai: 'SapChieu' },
    { ma_phim: 5, ten_phim: 'Deadpool & Wolverine', thoi_luong: 127, do_tuoi: 'T18', the_loais: [1, 2], quoc_gia: 'Mỹ', diem: 8.0, dao_dien: 'Shawn Levy', dien_vien: 'Ryan Reynolds, Hugh Jackman', mo_ta: 'Cặp đôi dị nhân lầy lội tái xuất trong vũ trụ điện ảnh Marvel để thực hiện nhiệm vụ giải cứu đa vũ trụ.', poster_url: '', trailer_url: 'https://www.youtube.com/embed/73_1biulkYk', ngay_khoi_chieu: '2026-12-01', trang_thai: 'SapChieu' },
    { ma_phim: 6, ten_phim: 'Thám Tử Lừng Danh Conan: Ngôi Sao 5 Cánh 1 Triệu Đô', thoi_luong: 111, do_tuoi: 'P', the_loais: [1, 5], quoc_gia: 'Nhật Bản', diem: 7.9, dao_dien: 'Chika Nagaoka', dien_vien: 'Minami Takayama, Wakana Yamazaki', mo_ta: 'Cuộc đối đầu kịch tính giữa Conan, Siêu trộm Kid và chàng kiếm sĩ tài ba Hattori Heiji tại Hakodate.', poster_url: '', trailer_url: 'https://www.youtube.com/embed/LEjhY15eCx0', ngay_khoi_chieu: '2026-12-15', trang_thai: 'SapChieu' },
    { ma_phim: 7, ten_phim: 'Nhà Bà Nữ', thoi_luong: 102, do_tuoi: 'T13', the_loais: [2, 8], quoc_gia: 'Việt Nam', diem: 7.8, dao_dien: 'Trấn Thành', dien_vien: 'Lê Giang, Uyển Ân, Trấn Thành', mo_ta: 'Một gia đình ba thế hệ cùng sống dưới một mái nhà với đủ chuyện dở khóc dở cười, để rồi mọi rạn nứt đều được hàn gắn bằng tình thân.', poster_url: '', trailer_url: 'https://www.youtube.com/embed/TcMBFSGVi1c', ngay_khoi_chieu: '2026-11-12', trang_thai: 'DangChieu' },
    { ma_phim: 8, ten_phim: 'Inside Out 2: Những Mảnh Ghép Cảm Xúc', thoi_luong: 96, do_tuoi: 'P', the_loais: [5, 8], quoc_gia: 'Mỹ', diem: 8.3, dao_dien: 'Kelsey Mann', dien_vien: 'Amy Poehler, Maya Hawke, Phyllis Smith', mo_ta: 'Riley bước vào tuổi thiếu niên và trung tâm điều khiển cảm xúc bất ngờ đón thêm những cảm xúc mới: Lo Âu, Ghen Tị, Ngượng Ngùng.', poster_url: '', trailer_url: 'https://www.youtube.com/embed/73_1biulkYk', ngay_khoi_chieu: '2026-11-08', trang_thai: 'DangChieu' },
    { ma_phim: 9, ten_phim: 'Dune: Hành Tinh Cát - Phần Hai', thoi_luong: 166, do_tuoi: 'T13', the_loais: [6, 1], quoc_gia: 'Mỹ', diem: 8.6, dao_dien: 'Denis Villeneuve', dien_vien: 'Timothée Chalamet, Zendaya, Rebecca Ferguson', mo_ta: 'Paul Atreides hợp lực cùng người Fremen trên hành tinh Arrakis để trả thù những kẻ đã hủy diệt gia tộc mình.', poster_url: '', trailer_url: 'https://www.youtube.com/embed/LEjhY15eCx0', ngay_khoi_chieu: '2026-11-05', trang_thai: 'DangChieu' },
    { ma_phim: 10, ten_phim: 'Oppenheimer', thoi_luong: 180, do_tuoi: 'T18', the_loais: [7], quoc_gia: 'Mỹ', diem: 8.7, dao_dien: 'Christopher Nolan', dien_vien: 'Cillian Murphy, Emily Blunt, Robert Downey Jr.', mo_ta: 'Chân dung nhà vật lý J. Robert Oppenheimer và cuộc chạy đua chế tạo bom nguyên tử cùng gánh nặng đạo đức theo suốt cuộc đời ông.', poster_url: '', trailer_url: 'https://www.youtube.com/embed/TcMBFSGVi1c', ngay_khoi_chieu: '2026-10-28', trang_thai: 'DangChieu' },
    { ma_phim: 11, ten_phim: 'Kung Fu Panda 4', thoi_luong: 94, do_tuoi: 'P', the_loais: [5, 2, 8], quoc_gia: 'Mỹ', diem: 7.4, dao_dien: 'Mike Mitchell', dien_vien: 'Jack Black, Awkwafina, Viola Davis', mo_ta: 'Po phải chọn người kế nhiệm danh hiệu Thần Long Đại Hiệp trong khi đối đầu với phù thủy Tắc Kè có khả năng biến hình.', poster_url: '', trailer_url: 'https://www.youtube.com/embed/73_1biulkYk', ngay_khoi_chieu: '2026-11-02', trang_thai: 'DangChieu' },
    { ma_phim: 12, ten_phim: 'Godzilla x Kong: Đế Chế Mới', thoi_luong: 115, do_tuoi: 'T13', the_loais: [1, 6], quoc_gia: 'Mỹ', diem: 7.2, dao_dien: 'Adam Wingard', dien_vien: 'Rebecca Hall, Brian Tyree Henry, Dan Stevens', mo_ta: 'Hai quái vật huyền thoại buộc phải liên minh để chống lại một mối đe dọa khổng lồ ẩn sâu trong lòng Trái Đất.', poster_url: '', trailer_url: 'https://www.youtube.com/embed/73_1biulkYk', ngay_khoi_chieu: '2026-11-28', trang_thai: 'SapChieu' },
    { ma_phim: 13, ten_phim: 'Bố Già', thoi_luong: 128, do_tuoi: 'T13', the_loais: [8, 7, 2], quoc_gia: 'Việt Nam', diem: 8.0, dao_dien: 'Trấn Thành, Vũ Ngọc Đãng', dien_vien: 'Trấn Thành, Tuấn Trần, Ngân Chi, Lê Giang', mo_ta: 'Chuyện của một người cha lam lũ ở khu chung cư cũ và những va vấp, hiểu lầm giữa các thế hệ trong một gia đình nghèo.', poster_url: '', trailer_url: 'https://www.youtube.com/embed/LEjhY15eCx0', ngay_khoi_chieu: '2026-10-30', trang_thai: 'DangChieu' },
    { ma_phim: 14, ten_phim: 'Mắt Biếc', thoi_luong: 117, do_tuoi: 'T13', the_loais: [4, 7], quoc_gia: 'Việt Nam', diem: 7.9, dao_dien: 'Victor Vũ', dien_vien: 'Trần Nghĩa, Trúc Anh, Khả Ngân', mo_ta: 'Mối tình đơn phương day dứt của Ngạn dành cho Hà Lan, cô bạn thuở nhỏ có đôi mắt đẹp như làn nước mùa thu ở làng Đo Đo.', poster_url: '', trailer_url: 'https://www.youtube.com/embed/TcMBFSGVi1c', ngay_khoi_chieu: '2026-11-06', trang_thai: 'DangChieu' },
    { ma_phim: 15, ten_phim: 'Tiệc Trăng Máu', thoi_luong: 113, do_tuoi: 'T16', the_loais: [2, 7], quoc_gia: 'Việt Nam', diem: 8.2, dao_dien: 'Nguyễn Quang Dũng', dien_vien: 'Thái Hòa, Ngô Thanh Vân', mo_ta: 'Bữa tiệc họp mặt của nhóm bạn thân biến thành trò chơi để điện thoại giữa bàn, nơi mọi bí mật đều có nguy cơ bị phơi bày.', poster_url: '', trailer_url: 'https://www.youtube.com/embed/73_1biulkYk', ngay_khoi_chieu: '2026-10-25', trang_thai: 'DangChieu' },
    { ma_phim: 16, ten_phim: 'Top Gun: Maverick', thoi_luong: 130, do_tuoi: 'T13', the_loais: [1], quoc_gia: 'Mỹ', diem: 8.5, dao_dien: 'Joseph Kosinski', dien_vien: 'Tom Cruise, Miles Teller, Jennifer Connelly', mo_ta: 'Sau hơn ba thập kỷ phục vụ, phi công huyền thoại Maverick trở lại huấn luyện thế hệ phi công ưu tú cho một nhiệm vụ gần như bất khả thi.', poster_url: '', trailer_url: 'https://www.youtube.com/embed/LEjhY15eCx0', ngay_khoi_chieu: '2026-10-20', trang_thai: 'DangChieu' },
    { ma_phim: 17, ten_phim: 'Barbie', thoi_luong: 114, do_tuoi: 'T13', the_loais: [2, 8], quoc_gia: 'Mỹ', diem: 7.5, dao_dien: 'Greta Gerwig', dien_vien: 'Margot Robbie, Ryan Gosling, America Ferrera', mo_ta: 'Barbie rời Barbieland màu hồng để bước vào thế giới thực và khám phá ý nghĩa của việc làm một con người đúng nghĩa.', poster_url: '', trailer_url: 'https://www.youtube.com/embed/TcMBFSGVi1c', ngay_khoi_chieu: '2026-10-22', trang_thai: 'DangChieu' },
    { ma_phim: 18, ten_phim: 'Smile: Nụ Cười Ma Quái', thoi_luong: 115, do_tuoi: 'T18', the_loais: [3], quoc_gia: 'Mỹ', diem: 7.1, dao_dien: 'Parker Finn', dien_vien: 'Sosie Bacon', mo_ta: 'Sau khi chứng kiến một bệnh nhân tự sát với nụ cười rợn người, bác sĩ tâm lý Rose bị một thực thể bí ẩn bám theo.', poster_url: '', trailer_url: 'https://www.youtube.com/embed/73_1biulkYk', ngay_khoi_chieu: '2026-11-14', trang_thai: 'DangChieu' },
    { ma_phim: 19, ten_phim: 'A Quiet Place: Ngày Một', thoi_luong: 100, do_tuoi: 'T16', the_loais: [3, 6], quoc_gia: 'Mỹ', diem: 7.3, dao_dien: 'Michael Sarnoski', dien_vien: 'Lupita Nyong\'o, Joseph Quinn', mo_ta: 'Cuộc xâm lăng của những sinh vật săn mồi bằng âm thanh nhìn từ ngày đầu tiên giữa lòng thành phố New York đông đúc.', poster_url: '', trailer_url: 'https://www.youtube.com/embed/LEjhY15eCx0', ngay_khoi_chieu: '2026-12-05', trang_thai: 'SapChieu' },
    { ma_phim: 20, ten_phim: 'Interstellar: Hố Đen Tử Thần', thoi_luong: 169, do_tuoi: 'T13', the_loais: [6, 7], quoc_gia: 'Mỹ', diem: 9.0, dao_dien: 'Christopher Nolan', dien_vien: 'Matthew McConaughey, Anne Hathaway', mo_ta: 'Khi Trái Đất cạn kiệt tài nguyên, một nhóm nhà thám hiểm băng qua hố sâu vũ trụ để tìm ngôi nhà mới cho nhân loại.', poster_url: '', trailer_url: 'https://www.youtube.com/embed/LEjhY15eCx0', ngay_khoi_chieu: '2026-10-15', trang_thai: 'DangChieu' },
    { ma_phim: 21, ten_phim: 'La La Land', thoi_luong: 128, do_tuoi: 'T13', the_loais: [4, 7], quoc_gia: 'Mỹ', diem: 8.3, dao_dien: 'Damien Chazelle', dien_vien: 'Ryan Gosling, Emma Stone', mo_ta: 'Chuyện tình của một nghệ sĩ jazz và một cô diễn viên trẻ giữa Los Angeles, nơi giấc mơ và tình yêu luôn giằng co nhau.', poster_url: '', trailer_url: 'https://www.youtube.com/embed/TcMBFSGVi1c', ngay_khoi_chieu: '2026-11-13', trang_thai: 'DangChieu' },
    { ma_phim: 22, ten_phim: 'Coco: Hội Ngộ Diệu Kỳ', thoi_luong: 105, do_tuoi: 'P', the_loais: [5, 8], quoc_gia: 'Mỹ', diem: 8.9, dao_dien: 'Lee Unkrich', dien_vien: 'Anthony Gonzalez, Gael García Bernal', mo_ta: 'Cậu bé Miguel mê âm nhạc lạc vào Vùng đất của người đã khuất và khám phá bí mật đằng sau lời nguyền âm nhạc của gia đình.', poster_url: '', trailer_url: 'https://www.youtube.com/embed/73_1biulkYk', ngay_khoi_chieu: '2026-11-16', trang_thai: 'DangChieu' },
    { ma_phim: 23, ten_phim: 'Parasite: Ký Sinh Trùng', thoi_luong: 132, do_tuoi: 'T18', the_loais: [7, 2], quoc_gia: 'Hàn Quốc', diem: 8.9, dao_dien: 'Bong Joon-ho', dien_vien: 'Song Kang-ho, Choi Woo-shik', mo_ta: 'Gia đình nghèo khó dần len lỏi vào cuộc sống của một gia đình giàu có, kéo theo chuỗi sự kiện bất ngờ và đen tối.', poster_url: '', trailer_url: 'https://www.youtube.com/embed/LEjhY15eCx0', ngay_khoi_chieu: '2026-10-18', trang_thai: 'DangChieu' },
    { ma_phim: 24, ten_phim: 'Your Name: Tên Cậu Là Gì?', thoi_luong: 106, do_tuoi: 'P', the_loais: [4, 5], quoc_gia: 'Nhật Bản', diem: 8.8, dao_dien: 'Makoto Shinkai', dien_vien: 'Ryunosuke Kamiki, Mone Kamishiraishi', mo_ta: 'Hai người xa lạ bỗng hoán đổi cơ thể cho nhau và dần tìm cách gặp mặt, vượt qua khoảng cách của không gian và thời gian.', poster_url: '', trailer_url: 'https://www.youtube.com/embed/TcMBFSGVi1c', ngay_khoi_chieu: '2026-11-11', trang_thai: 'DangChieu' },
    { ma_phim: 25, ten_phim: 'John Wick 4', thoi_luong: 169, do_tuoi: 'T18', the_loais: [1], quoc_gia: 'Mỹ', diem: 8.0, dao_dien: 'Chad Stahelski', dien_vien: 'Keanu Reeves, Donnie Yen', mo_ta: 'John Wick tìm đường đánh bại Hội Đồng Tối Cao, nhưng trước đó anh phải đối đầu với kẻ thù mới trên khắp thế giới.', poster_url: '', trailer_url: 'https://www.youtube.com/embed/TcMBFSGVi1c', ngay_khoi_chieu: '2026-12-08', trang_thai: 'SapChieu' },
    { ma_phim: 26, ten_phim: 'Mission: Impossible - Dead Reckoning', thoi_luong: 163, do_tuoi: 'T13', the_loais: [1], quoc_gia: 'Mỹ', diem: 7.9, dao_dien: 'Christopher McQuarrie', dien_vien: 'Tom Cruise, Hayley Atwell', mo_ta: 'Ethan Hunt và đồng đội truy tìm một loại vũ khí mới đáng sợ trước khi nó rơi vào tay kẻ xấu.', poster_url: '', trailer_url: 'https://www.youtube.com/embed/73_1biulkYk', ngay_khoi_chieu: '2026-12-12', trang_thai: 'SapChieu' },
    { ma_phim: 27, ten_phim: 'Talk to Me: Cuộc Gọi Từ Cõi Âm', thoi_luong: 95, do_tuoi: 'T18', the_loais: [3], quoc_gia: 'Úc', diem: 7.4, dao_dien: 'Danny Philippou, Michael Philippou', dien_vien: 'Sophie Wilde', mo_ta: 'Một nhóm bạn trẻ tìm thấy thú vui mới khi chạm vào bàn tay bí ẩn có thể triệu hồi linh hồn, cho đến khi trò chơi vượt khỏi tầm kiểm soát.', poster_url: '', trailer_url: 'https://www.youtube.com/embed/LEjhY15eCx0', ngay_khoi_chieu: '2026-12-19', trang_thai: 'SapChieu' },
    { ma_phim: 28, ten_phim: 'Spider-Man: Across the Spider-Verse', thoi_luong: 140, do_tuoi: 'P', the_loais: [5, 1], quoc_gia: 'Mỹ', diem: 8.6, dao_dien: 'Joaquim Dos Santos', dien_vien: 'Shameik Moore, Hailee Steinfeld', mo_ta: 'Miles Morales du hành qua đa vũ trụ, gặp gỡ đội Spider-People và phải đối mặt với lựa chọn khó khăn về vai trò người hùng.', poster_url: '', trailer_url: 'https://www.youtube.com/embed/TcMBFSGVi1c', ngay_khoi_chieu: '2026-12-22', trang_thai: 'SapChieu' }
  ];

  const phong_chieus = [];
  for (let i = 1; i <= 7; i++) {
    phong_chieus.push({ ma_phong: i, ten_phong: `Phòng 0${i}`, ma_rap: 1, so_hang: 5, so_ghe_moi_hang: 8, trang_thai: 'HoatDong' });
  }

  const suat_chieus = [
    { ma_suat: 1, ma_phim: 1, ten_phim: 'Đất Rừng Phương Nam', ma_phong: 1, ten_phong: 'Phòng 01', ngay_chieu: todayStr, gio_bat_dau: '09:30', gio_ket_thuc: '11:20', bang_gia: 'Bảng giá chuẩn 2026', trang_thai: 'DangChieu' },
    { ma_suat: 2, ma_phim: 1, ten_phim: 'Đất Rừng Phương Nam', ma_phong: 1, ten_phong: 'Phòng 01', ngay_chieu: tomorrowStr, gio_bat_dau: '13:15', gio_ket_thuc: '15:05', bang_gia: 'Bảng giá chuẩn 2026', trang_thai: 'SapChieu' },
    { ma_suat: 3, ma_phim: 1, ten_phim: 'Đất Rừng Phương Nam', ma_phong: 2, ten_phong: 'Phòng 02', ngay_chieu: tomorrowStr, gio_bat_dau: '16:45', gio_ket_thuc: '18:35', bang_gia: 'Bảng giá chuẩn 2026', trang_thai: 'SapChieu' },
    { ma_suat: 4, ma_phim: 1, ten_phim: 'Đất Rừng Phương Nam', ma_phong: 3, ten_phong: 'Phòng 03', ngay_chieu: tomorrowStr, gio_bat_dau: '20:00', gio_ket_thuc: '21:50', bang_gia: 'Suất Cuối Tuần Bom Tấn', trang_thai: 'SapChieu' },
    { ma_suat: 5, ma_phim: 2, ten_phim: 'Mai', ma_phong: 2, ten_phong: 'Phòng 02', ngay_chieu: tomorrowStr, gio_bat_dau: '10:00', gio_ket_thuc: '12:11', bang_gia: 'Bảng giá chuẩn 2026', trang_thai: 'DangChieu' },
    { ma_suat: 6, ma_phim: 2, ten_phim: 'Mai', ma_phong: 2, ten_phong: 'Phòng 02', ngay_chieu: tomorrowStr, gio_bat_dau: '14:30', gio_ket_thuc: '16:41', bang_gia: 'Bảng giá chuẩn 2026', trang_thai: 'SapChieu' },
    { ma_suat: 7, ma_phim: 3, ten_phim: 'Lật Mặt 7: Một Điều Ước', ma_phong: 3, ten_phong: 'Phòng 03', ngay_chieu: tomorrowStr, gio_bat_dau: '10:30', gio_ket_thuc: '12:48', bang_gia: 'Bảng giá chuẩn 2026', trang_thai: 'DangChieu' },
    { ma_suat: 8, ma_phim: 3, ten_phim: 'Lật Mặt 7: Một Điều Ước', ma_phong: 1, ten_phong: 'Phòng 01', ngay_chieu: tomorrowStr, gio_bat_dau: '15:30', gio_ket_thuc: '17:48', bang_gia: 'Bảng giá chuẩn 2026', trang_thai: 'SapChieu' }
  ];

  // Tạo suất chiếu tự động cho các phim Đang Chiếu >= 7
  const toMin = t => parseInt(t.slice(0, 2), 10) * 60 + parseInt(t.slice(3), 10);
  const toHHMM = m => pad2(Math.floor(m / 60)) + ':' + pad2(m % 60);
  const starts = [];
  for (let m = 8 * 60 + 30; m <= 22 * 60; m += 30) starts.push(toHHMM(m));
  let nextId = 9;
  const newMovies = phims.filter(p => p.trang_thai === 'DangChieu' && p.ma_phim >= 7);
  const roomLoad = r => suat_chieus.filter(s => s.ma_phong === r.ma_phong)
    .reduce((sum, s) => sum + toMin(s.gio_ket_thuc) - toMin(s.gio_bat_dau), 0);
  [1, 2].forEach(() => {
    newMovies.forEach(p => {
      const mine = suat_chieus.filter(s => s.ma_phim === p.ma_phim).map(s => toMin(s.gio_bat_dau));
      const sortedRooms = phong_chieus.slice().sort((x, y) => roomLoad(x) - roomLoad(y));
      for (const r of sortedRooms) {
        for (const st of starts) {
          const start = toMin(st), end = start + p.thoi_luong;
          if (end > 23 * 60 + 59) break;
          if (mine.some(u => Math.abs(u - start) < 180)) continue;
          const busy = suat_chieus.some(s => s.ma_phong === r.ma_phong && s.ngay_chieu === tomorrowStr &&
            start < toMin(s.gio_ket_thuc) && end > toMin(s.gio_bat_dau));
          if (busy) continue;
          suat_chieus.push({
            ma_suat: nextId++, ma_phim: p.ma_phim, ten_phim: p.ten_phim,
            ma_phong: r.ma_phong, ten_phong: r.ten_phong, ngay_chieu: tomorrowStr,
            gio_bat_dau: toHHMM(start), gio_ket_thuc: toHHMM(end),
            bang_gia: 'Bảng giá chuẩn 2026', trang_thai: 'SapChieu'
          });
          return;
        }
      }
    });
  });
  suat_chieus.sort((a, b) => a.ma_suat - b.ma_suat);

  return {
    tai_khoans: [
      { ma_tk: 1, email: 'khachhang@tdmu.edu.vn', sdt: '0912345678', mat_khau: '123456', vai_tro: 'KhachHang', trang_thai: 'HoatDong', ho_ten: 'Nguyễn Mạnh Dũng (SV)', ma_so_sv_cb: '2424802010310' },
      { ma_tk: 2, email: 'banve@tdmu.edu.vn', sdt: '0901000002', mat_khau: '123456', vai_tro: 'NhanVien', trang_thai: 'HoatDong', ho_ten: 'Phạm Minh Phúc', chuc_vu: 'NV Bán vé & Soát vé', ma_nv_code: 'NV001' },
      { ma_tk: 3, email: 'soatve@tdmu.edu.vn', sdt: '0901000003', mat_khau: '123456', vai_tro: 'NhanVien', trang_thai: 'HoatDong', ho_ten: 'Lê Hoàng Nam', chuc_vu: 'NV Soát vé phòng chiếu', ma_nv_code: 'NV002' },
      { ma_tk: 4, email: 'admin@tdmu.edu.vn', sdt: '0901000001', mat_khau: '123456', vai_tro: 'QuanLy', trang_thai: 'HoatDong', ho_ten: 'Trần Ngọc Vĩnh Phong', chuc_vu: 'Quản lý rạp', ma_nv_code: 'QL001' }
    ],
    combos: [
      { ma_combo: 1, ten_combo: 'Combo 1 Bắp + 1 Nước', ten: 'Combo 1 Bắp + 1 Nước', mo_ta: '1 Bắp ngọt tiêu chuẩn + 1 Ly nước ngọt 22oz', gia: 55000, trang_thai: 'DangBan' },
      { ma_combo: 2, ten_combo: 'Combo 2 Bắp + 2 Nước', ten: 'Combo 2 Bắp + 2 Nước', mo_ta: '2 Bắp ngọt tiêu chuẩn + 2 Ly nước ngọt 22oz', gia: 95000, trang_thai: 'DangBan' },
      { ma_combo: 3, ten_combo: 'Combo Đặc Biệt (Bắp lớn + 2 Nước + Snack)', ten: 'Combo Đặc Biệt (Bắp lớn + 2 Nước + Snack)', mo_ta: '1 Bắp phô mai lớn + 2 Ly nước ngọt + 1 Snack khoai tây', gia: 120000, trang_thai: 'DangBan' }
    ],
    khuyen_mais: [
      { ma_km: 1, ma_code: 'SVTDMU10', ten_km: 'Ưu đãi Sinh viên TDMU 10%', loai_giam: 'PhanTram', gia_tri: 10, chi_sv: true, vo_han: true, mo_ta: 'Giảm 10% vô hạn cho tài khoản có mã số sinh viên TDMU', trang_thai: 'HoatDong' }
    ],
    phims,
    phong_chieus,
    suat_chieus,
    ghe_bao_tri: { 1: [], 2: ['B8'], 3: [], 4: [], 5: [], 6: [], 7: [] },
    ghe_da_ban: { 1: ['B4', 'C5', 'E8', 'B8', 'D3', 'B3'], 2: ['A1', 'A2'], 5: ['D4', 'D5'] },
    don_dat_ves: [
      {
        ma_don: 'TDMU-341170', ma_suat: 1, ten_phim: 'Đất Rừng Phương Nam',
        suat_chieu: `09:30 - ${todayStr}`, ngay_chieu: todayStr, gio_bat_dau: '09:30',
        phong: 'Phòng 01', ghe: ['E8', 'B8'], combos: ['Combo 1 Bắp + 1 Nước (x1)', 'Combo 2 Bắp + 2 Nước (x1)'],
        tong_tien: 300000, trang_thai: 'Đã thanh toán', kenh_ban: 'Online',
        email_khach: 'khachhang@tdmu.edu.vn', ma_khach: 1, ngay_tao: `${todayStr} 08:00:00`,
        ma_qr: 'TDMU_341170_E8_B8', da_soat: false
      },
      {
        ma_don: 'TDMU-589857', ma_suat: 1, ten_phim: 'Đất Rừng Phương Nam',
        suat_chieu: `09:30 - ${todayStr}`, ngay_chieu: todayStr, gio_bat_dau: '09:30',
        phong: 'Phòng 01', ghe: ['D3', 'B3'], combos: [],
        tong_tien: 150000, trang_thai: 'Đã thanh toán', kenh_ban: 'Tại quầy',
        email_khach: '', ma_khach: null, ngay_tao: `${todayStr} 08:05:00`,
        ma_qr: 'TDMU_589857_D3_B3', da_soat: false
      }
    ]
  };
}

async function ensureSchemaAndSeed() {
  const p = await getPool();

  // 1. Tạo bảng app_config & mở rộng cột cần thiết cho ứng dụng web (giữ nguyên cấu trúc 22 bảng gốc)
  await p.request().batch(`
    IF OBJECT_ID('app_config', 'U') IS NULL
    CREATE TABLE app_config (
      cfg_key VARCHAR(50) PRIMARY KEY,
      cfg_val NVARCHAR(MAX),
      updated_at DATETIME2 DEFAULT GETDATE()
    );

    IF COL_LENGTH('tai_khoan', 'mat_khau') IS NULL
      ALTER TABLE tai_khoan ADD mat_khau NVARCHAR(255) NULL;

    IF COL_LENGTH('phim', 'quoc_gia') IS NULL
      ALTER TABLE phim ADD quoc_gia NVARCHAR(50) NULL;
    IF COL_LENGTH('phim', 'diem') IS NULL
      ALTER TABLE phim ADD diem DECIMAL(3,1) NULL;

    IF COL_LENGTH('suat_chieu', 'bang_gia') IS NULL
      ALTER TABLE suat_chieu ADD bang_gia NVARCHAR(100) NULL;

    IF COL_LENGTH('khuyen_mai', 'chi_sv') IS NULL
      ALTER TABLE khuyen_mai ADD chi_sv BIT NOT NULL DEFAULT 0;
    IF COL_LENGTH('khuyen_mai', 'vo_han') IS NULL
      ALTER TABLE khuyen_mai ADD vo_han BIT NOT NULL DEFAULT 0;
    IF COL_LENGTH('khuyen_mai', 'mo_ta') IS NULL
      ALTER TABLE khuyen_mai ADD mo_ta NVARCHAR(300) NULL;

    IF COL_LENGTH('don_dat_ve', 'email_khach') IS NULL
      ALTER TABLE don_dat_ve ADD email_khach NVARCHAR(100) NULL;
    IF COL_LENGTH('don_dat_ve', 'combos_json') IS NULL
      ALTER TABLE don_dat_ve ADD combos_json NVARCHAR(MAX) NULL;
    IF COL_LENGTH('don_dat_ve', 'ghe_json') IS NULL
      ALTER TABLE don_dat_ve ADD ghe_json NVARCHAR(MAX) NULL;
    IF COL_LENGTH('don_dat_ve', 'ma_qr') IS NULL
      ALTER TABLE don_dat_ve ADD ma_qr NVARCHAR(128) NULL;
    IF COL_LENGTH('don_dat_ve', 'da_soat') IS NULL
      ALTER TABLE don_dat_ve ADD da_soat BIT NOT NULL DEFAULT 0;
    IF COL_LENGTH('don_dat_ve', 'thoi_gian_soat') IS NULL
      ALTER TABLE don_dat_ve ADD thoi_gian_soat NVARCHAR(50) NULL;
    IF COL_LENGTH('don_dat_ve', 'thoi_gian_huy') IS NULL
      ALTER TABLE don_dat_ve ADD thoi_gian_huy NVARCHAR(50) NULL;
    IF COL_LENGTH('don_dat_ve', 'ma_km_code') IS NULL
      ALTER TABLE don_dat_ve ADD ma_km_code VARCHAR(30) NULL;

    IF COL_LENGTH('giu_ghe', 'context') IS NULL
      ALTER TABLE giu_ghe ADD context VARCHAR(20) NULL;
    IF COL_LENGTH('giu_ghe', 'tab_id') IS NULL
      ALTER TABLE giu_ghe ADD tab_id VARCHAR(80) NULL;
    IF COL_LENGTH('giu_ghe', 'user_id') IS NULL
      ALTER TABLE giu_ghe ADD user_id INT NULL;
  `);

  // Cho phép giu_ghe.ma_don nhận NULL (giữ ghế 10 phút trước khi tạo đơn)
  await p.request().batch(`
    IF EXISTS (
      SELECT 1 FROM INFORMATION_SCHEMA.COLUMNS
      WHERE TABLE_NAME = 'giu_ghe' AND COLUMN_NAME = 'ma_don' AND IS_NULLABLE = 'NO'
    )
    BEGIN
      ALTER TABLE giu_ghe ALTER COLUMN ma_don INT NULL;
    END
  `);

  // Đảm bảo thể loại Gia đình (8) tồn tại khớp với web
  await p.request().query(`
    UPDATE the_loai SET ten_the_loai = N'Gia đình' WHERE ma_the_loai = 8 AND ten_the_loai = N'Lịch sử';
  `);

  const seeded = await getAppConfig(p, 'web_seed_v1_done', null);
  if (!seeded) {
    const seed = buildSeedDataForSql();
    await syncTaiKhoansToSql(p, seed.tai_khoans);
    await syncCombosToSql(p, seed.combos);
    await syncKhuyenMaisToSql(p, seed.khuyen_mais);
    await syncPhimsToSql(p, seed.phims);
    await syncPhongChieusToSql(p, seed.phong_chieus, seed.ghe_bao_tri);
    await syncSuatChieusToSql(p, seed.suat_chieus);
    await syncDonDatVesToSql(p, seed.don_dat_ves);
    await setAppConfig(p, 'seed_sold_seats', { 1: ['B4', 'C5'], 2: ['A1', 'A2'], 5: ['D4', 'D5'] });
    await setAppConfig(p, 'bang_gia_ghe', { thuong: 60000, vip: 90000 });
    await setAppConfig(p, 'da_dung_khuyen_mai', []);
    await setAppConfig(p, 'raps', [
      { ma_rap: 1, ten_rap: 'Rạp TDMU - Cơ sở chính', dia_chi: '6 Trần Văn Ơn, Phú Hòa, Thủ Dầu Một', trang_thai: 'HoatDong' },
      { ma_rap: 2, ten_rap: 'Rạp TDMU - Cơ sở phụ', dia_chi: 'Khu B, Trường ĐH Thủ Dầu Một', trang_thai: 'HoatDong' }
    ]);
    await setAppConfig(p, 'sync_version', '1');
    await setAppConfig(p, 'web_seed_v1_done', '1');
  }

  // Luôn đảm bảo có tài khoản admin@tdmu.edu.vn hoạt động
  const adm = await p.request().query(`SELECT ma_tk FROM tai_khoan WHERE LOWER(email) = 'admin@tdmu.edu.vn'`);
  if (!adm.recordset.length) {
    await p.request()
      .input('email', sql.NVarChar(100), 'admin@tdmu.edu.vn')
      .input('sdt', sql.VarChar(15), '0901000001')
      .input('hash', sql.VarChar(255), sha256('123456'))
      .input('pass', sql.NVarChar(255), '123456')
      .query(`
        INSERT INTO tai_khoan (email, so_dien_thoai, mat_khau_hash, mat_khau, vai_tro, trang_thai)
        VALUES (@email, @sdt, @hash, @pass, 'QuanLy', 'HoatDong');
        DECLARE @id INT = SCOPE_IDENTITY();
        INSERT INTO nhan_vien (ma_tk, ma_nv_code, ho_ten, so_dien_thoai, chuc_vu)
        VALUES (@id, 'QL001', N'Trần Ngọc Vĩnh Phong', @sdt, N'Quản lý rạp');
      `);
  }
}

async function syncTaiKhoansToSql(p, accounts) {
  if (!Array.isArray(accounts)) return;

  // Lấy danh sách ma_tk hiện có trong SQL Server
  const existingRes = await p.request().query('SELECT ma_tk FROM tai_khoan');
  const existingIds = new Set(existingRes.recordset.map(r => Number(r.ma_tk)));
  const incomingIds = new Set(accounts.map(a => Number(a.ma_tk)));

  // Xóa các tài khoản đã bị admin xóa (không xóa nếu còn đơn đặt vé liên kết để tránh lỗi FK, hoặc xóa khach_hang/nhan_vien liên quan)
  for (const oldId of existingIds) {
    if (!incomingIds.has(oldId)) {
      try {
        await p.request().input('id', sql.Int, oldId).query(`
          UPDATE don_dat_ve SET ma_kh = NULL WHERE ma_kh IN (SELECT ma_kh FROM khach_hang WHERE ma_tk = @id);
          UPDATE don_dat_ve SET ma_nv = NULL WHERE ma_nv IN (SELECT ma_nv FROM nhan_vien WHERE ma_tk = @id);
          DELETE FROM giu_ghe WHERE user_id = @id;
          DELETE FROM ma_xac_thuc WHERE ma_tk = @id;
          DELETE FROM nhat_ky WHERE ma_tk = @id;
          DELETE FROM khach_hang WHERE ma_tk = @id;
          DELETE FROM nhan_vien WHERE ma_tk = @id;
          DELETE FROM tai_khoan WHERE ma_tk = @id;
        `);
      } catch (e) {}
    }
  }

  for (const a of accounts) {
    const id = Number(a.ma_tk);
    const pass = a.mat_khau || '123456';
    const hash = sha256(pass);
    const role = a.vai_tro || 'KhachHang';
    const status = a.trang_thai || 'HoatDong';
    const phone = a.sdt ? String(a.sdt).trim() : null;

    if (existingIds.has(id)) {
      await p.request()
        .input('id', sql.Int, id)
        .input('email', sql.NVarChar(100), a.email)
        .input('sdt', sql.VarChar(15), phone)
        .input('hash', sql.VarChar(255), hash)
        .input('pass', sql.NVarChar(255), pass)
        .input('role', sql.VarChar(20), role)
        .input('status', sql.VarChar(20), status)
        .query(`
          UPDATE tai_khoan
          SET email = @email, so_dien_thoai = @sdt, mat_khau_hash = @hash, mat_khau = @pass, vai_tro = @role, trang_thai = @status
          WHERE ma_tk = @id
        `);
    } else {
      await p.request()
        .input('id', sql.Int, id)
        .input('email', sql.NVarChar(100), a.email)
        .input('sdt', sql.VarChar(15), phone)
        .input('hash', sql.VarChar(255), hash)
        .input('pass', sql.NVarChar(255), pass)
        .input('role', sql.VarChar(20), role)
        .input('status', sql.VarChar(20), status)
        .query(`
          SET IDENTITY_INSERT tai_khoan ON;
          INSERT INTO tai_khoan (ma_tk, email, so_dien_thoai, mat_khau_hash, mat_khau, vai_tro, trang_thai)
          VALUES (@id, @email, @sdt, @hash, @pass, @role, @status);
          SET IDENTITY_INSERT tai_khoan OFF;
        `);
    }

    if (role === 'KhachHang') {
      await p.request().input('id', sql.Int, id).query('DELETE FROM nhan_vien WHERE ma_tk = @id');
      const doiTuong = a.ma_so_sv_cb ? 'SVTDMU' : 'BenNgoai';
      await p.request()
        .input('id', sql.Int, id)
        .input('name', sql.NVarChar(100), a.ho_ten || 'Khách hàng')
        .input('mssv', sql.VarChar(20), a.ma_so_sv_cb || null)
        .input('dt', sql.VarChar(20), doiTuong)
        .query(`
          IF EXISTS (SELECT 1 FROM khach_hang WHERE ma_tk = @id)
            UPDATE khach_hang SET ho_ten = @name, ma_so_sv_cb = @mssv, doi_tuong = @dt WHERE ma_tk = @id
          ELSE
            INSERT INTO khach_hang (ma_tk, ho_ten, ma_so_sv_cb, doi_tuong) VALUES (@id, @name, @mssv, @dt)
        `);
    } else {
      await p.request().input('id', sql.Int, id).query('DELETE FROM khach_hang WHERE ma_tk = @id');
      const nvCode = a.ma_nv_code || ((role === 'QuanLy' ? 'QL' : 'NV') + String(id).padStart(3, '0'));
      await p.request()
        .input('id', sql.Int, id)
        .input('code', sql.VarChar(20), nvCode)
        .input('name', sql.NVarChar(100), a.ho_ten || 'Nhân viên')
        .input('sdt', sql.VarChar(15), phone)
        .input('cv', sql.NVarChar(50), a.chuc_vu || (role === 'QuanLy' ? 'Quản lý rạp' : 'Nhân viên'))
        .query(`
          IF EXISTS (SELECT 1 FROM nhan_vien WHERE ma_tk = @id)
            UPDATE nhan_vien SET ma_nv_code = @code, ho_ten = @name, so_dien_thoai = @sdt, chuc_vu = @cv WHERE ma_tk = @id
          ELSE
            INSERT INTO nhan_vien (ma_tk, ma_nv_code, ho_ten, so_dien_thoai, chuc_vu) VALUES (@id, @code, @name, @sdt, @cv)
        `);
    }
  }
}

async function syncCombosToSql(p, combos) {
  if (!Array.isArray(combos)) return;
  const existing = await p.request().query('SELECT ma_combo FROM combo');
  const existingIds = new Set(existing.recordset.map(r => Number(r.ma_combo)));
  const incomingIds = new Set(combos.map(c => Number(c.ma_combo)));

  for (const oldId of existingIds) {
    if (!incomingIds.has(oldId)) {
      await p.request().input('id', sql.Int, oldId).query(`
        DELETE FROM chi_tiet_combo WHERE ma_combo = @id;
        DELETE FROM combo WHERE ma_combo = @id;
      `);
    }
  }

  for (const c of combos) {
    const id = Number(c.ma_combo);
    const name = c.ten_combo || c.ten || `Combo ${id}`;
    if (existingIds.has(id)) {
      await p.request()
        .input('id', sql.Int, id)
        .input('name', sql.NVarChar(100), name)
        .input('desc', sql.NVarChar(300), c.mo_ta || '')
        .input('gia', sql.Decimal(12, 0), Number(c.gia) || 0)
        .input('st', sql.VarChar(20), c.trang_thai || 'DangBan')
        .query('UPDATE combo SET ten_combo = @name, mo_ta = @desc, gia = @gia, trang_thai = @st WHERE ma_combo = @id');
    } else {
      await p.request()
        .input('id', sql.Int, id)
        .input('name', sql.NVarChar(100), name)
        .input('desc', sql.NVarChar(300), c.mo_ta || '')
        .input('gia', sql.Decimal(12, 0), Number(c.gia) || 0)
        .input('st', sql.VarChar(20), c.trang_thai || 'DangBan')
        .query(`
          SET IDENTITY_INSERT combo ON;
          INSERT INTO combo (ma_combo, ten_combo, mo_ta, gia, trang_thai) VALUES (@id, @name, @desc, @gia, @st);
          SET IDENTITY_INSERT combo OFF;
        `);
    }
  }
}

async function syncKhuyenMaisToSql(p, vouchers) {
  if (!Array.isArray(vouchers)) return;
  const existing = await p.request().query('SELECT ma_km FROM khuyen_mai');
  const existingIds = new Set(existing.recordset.map(r => Number(r.ma_km)));
  const incomingIds = new Set(vouchers.map(v => Number(v.ma_km)));

  for (const oldId of existingIds) {
    if (!incomingIds.has(oldId)) {
      await p.request().input('id', sql.Int, oldId).query(`
        UPDATE don_dat_ve SET ma_km = NULL WHERE ma_km = @id;
        DELETE FROM khuyen_mai WHERE ma_km = @id;
      `);
    }
  }

  for (const v of vouchers) {
    const id = Number(v.ma_km);
    const code = String(v.ma_code || '').trim().toUpperCase();
    const chiSv = v.chi_sv ? 1 : 0;
    const voHan = (v.vo_han || code === 'SVTDMU10') ? 1 : 0;
    const doiTuong = chiSv ? 'SVTDMU' : 'TatCa';

    if (existingIds.has(id)) {
      await p.request()
        .input('id', sql.Int, id)
        .input('code', sql.VarChar(30), code)
        .input('ten', sql.NVarChar(100), v.ten_km || code)
        .input('loai', sql.VarChar(15), v.loai_giam || 'PhanTram')
        .input('gia_tri', sql.Decimal(12, 0), Number(v.gia_tri) || 0)
        .input('dt', sql.VarChar(20), doiTuong)
        .input('chi_sv', sql.Bit, chiSv)
        .input('vo_han', sql.Bit, voHan)
        .input('mota', sql.NVarChar(300), v.mo_ta || '')
        .input('st', sql.VarChar(20), v.trang_thai || 'HoatDong')
        .query(`
          UPDATE khuyen_mai
          SET ma_code = @code, ten_km = @ten, loai_giam = @loai, gia_tri = @gia_tri,
              doi_tuong_ap_dung = @dt, chi_sv = @chi_sv, vo_han = @vo_han, mo_ta = @mota, trang_thai = @st
          WHERE ma_km = @id
        `);
    } else {
      await p.request()
        .input('id', sql.Int, id)
        .input('code', sql.VarChar(30), code)
        .input('ten', sql.NVarChar(100), v.ten_km || code)
        .input('loai', sql.VarChar(15), v.loai_giam || 'PhanTram')
        .input('gia_tri', sql.Decimal(12, 0), Number(v.gia_tri) || 0)
        .input('dt', sql.VarChar(20), doiTuong)
        .input('chi_sv', sql.Bit, chiSv)
        .input('vo_han', sql.Bit, voHan)
        .input('mota', sql.NVarChar(300), v.mo_ta || '')
        .input('st', sql.VarChar(20), v.trang_thai || 'HoatDong')
        .query(`
          SET IDENTITY_INSERT khuyen_mai ON;
          INSERT INTO khuyen_mai (ma_km, ma_code, ten_km, loai_giam, gia_tri, ngay_bat_dau, ngay_ket_thuc, doi_tuong_ap_dung, chi_sv, vo_han, mo_ta, trang_thai)
          VALUES (@id, @code, @ten, @loai, @gia_tri, '2024-01-01', '2030-12-31', @dt, @chi_sv, @vo_han, @mota, @st);
          SET IDENTITY_INSERT khuyen_mai OFF;
        `);
    }
  }
}

async function syncPhimsToSql(p, phims) {
  if (!Array.isArray(phims)) return;
  const existing = await p.request().query('SELECT ma_phim FROM phim');
  const existingIds = new Set(existing.recordset.map(r => Number(r.ma_phim)));
  const incomingIds = new Set(phims.map(m => Number(m.ma_phim)));

  for (const oldId of existingIds) {
    if (!incomingIds.has(oldId)) {
      await p.request().input('id', sql.Int, oldId).query(`
        DELETE FROM phim_the_loai WHERE ma_phim = @id;
        DELETE FROM giu_ghe WHERE ma_suat IN (SELECT ma_suat FROM suat_chieu WHERE ma_phim = @id);
        DELETE FROM ve WHERE ma_suat IN (SELECT ma_suat FROM suat_chieu WHERE ma_phim = @id);
        DELETE FROM suat_chieu WHERE ma_phim = @id;
        DELETE FROM phim WHERE ma_phim = @id;
      `);
    }
  }

  for (const m of phims) {
    const id = Number(m.ma_phim);
    const release = /^\d{4}-\d{2}-\d{2}$/.test(m.ngay_khoi_chieu || '') ? m.ngay_khoi_chieu : null;
    if (existingIds.has(id)) {
      await p.request()
        .input('id', sql.Int, id)
        .input('ten', sql.NVarChar(200), m.ten_phim)
        .input('tl', sql.Int, Number(m.thoi_luong) || 100)
        .input('tuoi', sql.VarChar(5), m.do_tuoi || 'P')
        .input('qg', sql.NVarChar(50), m.quoc_gia || 'Việt Nam')
        .input('diem', sql.Decimal(3, 1), m.diem ? Number(m.diem) : null)
        .input('dd', sql.NVarChar(100), m.dao_dien || '')
        .input('dv', sql.NVarChar(300), m.dien_vien || '')
        .input('mt', sql.NVarChar(sql.MAX), m.mo_ta || '')
        .input('pos', sql.VarChar(300), m.poster_url || '')
        .input('tra', sql.VarChar(300), m.trailer_url || '')
        .input('nkc', sql.Date, release)
        .input('st', sql.VarChar(20), m.trang_thai || 'DangChieu')
        .query(`
          UPDATE phim
          SET ten_phim=@ten, thoi_luong=@tl, do_tuoi=@tuoi, quoc_gia=@qg, diem=@diem,
              dao_dien=@dd, dien_vien=@dv, mo_ta=@mt, poster_url=@pos, trailer_url=@tra,
              ngay_khoi_chieu=@nkc, trang_thai=@st
          WHERE ma_phim=@id
        `);
    } else {
      await p.request()
        .input('id', sql.Int, id)
        .input('ten', sql.NVarChar(200), m.ten_phim)
        .input('tl', sql.Int, Number(m.thoi_luong) || 100)
        .input('tuoi', sql.VarChar(5), m.do_tuoi || 'P')
        .input('qg', sql.NVarChar(50), m.quoc_gia || 'Việt Nam')
        .input('diem', sql.Decimal(3, 1), m.diem ? Number(m.diem) : null)
        .input('dd', sql.NVarChar(100), m.dao_dien || '')
        .input('dv', sql.NVarChar(300), m.dien_vien || '')
        .input('mt', sql.NVarChar(sql.MAX), m.mo_ta || '')
        .input('pos', sql.VarChar(300), m.poster_url || '')
        .input('tra', sql.VarChar(300), m.trailer_url || '')
        .input('nkc', sql.Date, release)
        .input('st', sql.VarChar(20), m.trang_thai || 'DangChieu')
        .query(`
          SET IDENTITY_INSERT phim ON;
          INSERT INTO phim (ma_phim, ten_phim, thoi_luong, do_tuoi, quoc_gia, diem, dao_dien, dien_vien, mo_ta, poster_url, trailer_url, ngay_khoi_chieu, trang_thai)
          VALUES (@id, @ten, @tl, @tuoi, @qg, @diem, @dd, @dv, @mt, @pos, @tra, @nkc, @st);
          SET IDENTITY_INSERT phim OFF;
        `);
    }

    // Thể loại phim
    await p.request().input('id', sql.Int, id).query('DELETE FROM phim_the_loai WHERE ma_phim = @id');
    const genres = Array.isArray(m.the_loais) ? [...new Set(m.the_loais)] : [];
    for (const gid of genres) {
      await p.request()
        .input('mp', sql.Int, id)
        .input('gt', sql.Int, Number(gid))
        .query(`
          IF EXISTS (SELECT 1 FROM the_loai WHERE ma_the_loai = @gt)
            INSERT INTO phim_the_loai (ma_phim, ma_the_loai) VALUES (@mp, @gt)
        `);
    }
  }
}

async function ensureRoomSeats(p, roomId) {
  const rows = ['A', 'B', 'C', 'D', 'E'];
  const existingRes = await p.request()
    .input('pid', sql.Int, roomId)
    .query('SELECT hang, so FROM ghe WHERE ma_phong = @pid');
  const existingSet = new Set(existingRes.recordset.map(g => `${g.hang}${g.so}`));

  for (const r of rows) {
    const loai = (r === 'C' || r === 'D' || r === 'E') ? 2 : 1;
    for (let col = 1; col <= 8; col++) {
      if (!existingSet.has(`${r}${col}`)) {
        await p.request()
          .input('pid', sql.Int, roomId)
          .input('loai', sql.Int, loai)
          .input('hang', sql.Char(1), r)
          .input('so', sql.TinyInt, col)
          .query('INSERT INTO ghe (ma_phong, ma_loai_ghe, hang, so, su_dung) VALUES (@pid, @loai, @hang, @so, 1)');
      }
    }
  }
}

async function syncPhongChieusToSql(p, rooms, baoTriMap) {
  if (Array.isArray(rooms)) {
    for (const r of rooms) {
      const id = Number(r.ma_phong);
      await p.request()
        .input('id', sql.Int, id)
        .input('rap', sql.Int, Number(r.ma_rap) || 1)
        .input('ten', sql.NVarChar(50), r.ten_phong || `Phòng 0${id}`)
        .input('hang', sql.TinyInt, Number(r.so_hang) || 5)
        .input('ghe', sql.TinyInt, Number(r.so_ghe_moi_hang) || 8)
        .input('st', sql.VarChar(20), r.trang_thai || 'HoatDong')
        .query(`
          IF EXISTS (SELECT 1 FROM phong_chieu WHERE ma_phong = @id)
            UPDATE phong_chieu SET ten_phong=@ten, so_hang=@hang, so_ghe_moi_hang=@ghe, trang_thai=@st WHERE ma_phong=@id
          ELSE
          BEGIN
            SET IDENTITY_INSERT phong_chieu ON;
            INSERT INTO phong_chieu (ma_phong, ma_rap, ten_phong, so_hang, so_ghe_moi_hang, trang_thai)
            VALUES (@id, @rap, @ten, @hang, @ghe, @st);
            SET IDENTITY_INSERT phong_chieu OFF;
          END
        `);
      await ensureRoomSeats(p, id);
    }
  }

  if (baoTriMap && typeof baoTriMap === 'object') {
    for (const roomKey of Object.keys(baoTriMap)) {
      const roomId = Number(roomKey);
      if (!roomId) continue;
      await ensureRoomSeats(p, roomId);
      const lockedSeats = Array.isArray(baoTriMap[roomKey]) ? baoTriMap[roomKey] : [];
      await p.request().input('pid', sql.Int, roomId).query('UPDATE ghe SET su_dung = 1 WHERE ma_phong = @pid');
      for (const seatId of lockedSeats) {
        const hang = String(seatId)[0];
        const so = parseInt(String(seatId).slice(1), 10);
        if (hang && so) {
          await p.request()
            .input('pid', sql.Int, roomId)
            .input('hang', sql.Char(1), hang)
            .input('so', sql.TinyInt, so)
            .query('UPDATE ghe SET su_dung = 0 WHERE ma_phong = @pid AND hang = @hang AND so = @so');
        }
      }
    }
  }
}

async function syncSuatChieusToSql(p, suats) {
  if (!Array.isArray(suats)) return;
  const existing = await p.request().query('SELECT ma_suat FROM suat_chieu');
  const existingIds = new Set(existing.recordset.map(r => Number(r.ma_suat)));
  const incomingIds = new Set(suats.map(s => Number(s.ma_suat)));

  for (const oldId of existingIds) {
    if (!incomingIds.has(oldId)) {
      await p.request().input('id', sql.Int, oldId).query(`
        DELETE FROM giu_ghe WHERE ma_suat = @id;
        DELETE FROM ve WHERE ma_suat = @id;
        UPDATE don_dat_ve SET ma_suat = (SELECT TOP 1 ma_suat FROM suat_chieu WHERE ma_suat <> @id) WHERE ma_suat = @id;
        DELETE FROM suat_chieu WHERE ma_suat = @id;
      `);
    }
  }

  for (const s of suats) {
    const id = Number(s.ma_suat);
    const startDt = parseLocalDateTime(s.ngay_chieu, s.gio_bat_dau);
    const endDt = parseLocalDateTime(s.ngay_chieu, s.gio_ket_thuc);

    if (existingIds.has(id)) {
      await p.request()
        .input('id', sql.Int, id)
        .input('mp', sql.Int, Number(s.ma_phim))
        .input('mph', sql.Int, Number(s.ma_phong))
        .input('bd', sql.DateTime2, startDt)
        .input('kt', sql.DateTime2, endDt)
        .input('bg', sql.NVarChar(100), s.bang_gia || 'Bảng giá chuẩn 2026')
        .input('st', sql.VarChar(20), s.trang_thai || 'SapChieu')
        .query(`
          UPDATE suat_chieu
          SET ma_phim=@mp, ma_phong=@mph, gio_bat_dau=@bd, gio_ket_thuc=@kt, bang_gia=@bg, trang_thai=@st
          WHERE ma_suat=@id
        `);
    } else {
      await p.request()
        .input('id', sql.Int, id)
        .input('mp', sql.Int, Number(s.ma_phim))
        .input('mph', sql.Int, Number(s.ma_phong))
        .input('bd', sql.DateTime2, startDt)
        .input('kt', sql.DateTime2, endDt)
        .input('bg', sql.NVarChar(100), s.bang_gia || 'Bảng giá chuẩn 2026')
        .input('st', sql.VarChar(20), s.trang_thai || 'SapChieu')
        .query(`
          SET IDENTITY_INSERT suat_chieu ON;
          INSERT INTO suat_chieu (ma_suat, ma_phim, ma_phong, ma_bang_gia, gio_bat_dau, gio_ket_thuc, bang_gia, trang_thai)
          VALUES (@id, @mp, @mph, 1, @bd, @kt, @bg, @st);
          SET IDENTITY_INSERT suat_chieu OFF;
        `);
    }
  }
}

async function resolveSeatId(p, maPhong, seatCode) {
  const hang = String(seatCode || '')[0];
  const so = parseInt(String(seatCode || '').slice(1), 10);
  if (!hang || !so) return null;
  const res = await p.request()
    .input('pid', sql.Int, maPhong)
    .input('h', sql.Char(1), hang)
    .input('s', sql.TinyInt, so)
    .query('SELECT ma_ghe FROM ghe WHERE ma_phong = @pid AND hang = @h AND so = @s');
  return res.recordset.length ? res.recordset[0].ma_ghe : null;
}

async function syncSingleOrderToSql(p, o) {
  const maCodeDon = o.ma_don;
  const statusSql = o.trang_thai === 'Đã hủy' ? 'DaHuy' : 'DaTT';
  const kenh = o.kenh_ban === 'Online' ? 'Online' : 'TaiQuay';

  // Tìm ma_suat
  let maSuat = Number(o.ma_suat) || null;
  let maPhong = null;
  if (maSuat) {
    const sRes = await p.request().input('ms', sql.Int, maSuat).query('SELECT ma_phong FROM suat_chieu WHERE ma_suat = @ms');
    if (sRes.recordset.length) maPhong = sRes.recordset[0].ma_phong;
    else maSuat = null;
  }
  if (!maSuat) {
    const sRes = await p.request()
      .input('tp', sql.NVarChar(200), o.ten_phim || '')
      .input('tph', sql.NVarChar(50), o.phong || '')
      .query(`
        SELECT TOP 1 sc.ma_suat, sc.ma_phong
        FROM suat_chieu sc
        JOIN phim ph ON sc.ma_phim = ph.ma_phim
        JOIN phong_chieu pc ON sc.ma_phong = pc.ma_phong
        WHERE ph.ten_phim = @tp AND pc.ten_phong = @tph
        ORDER BY sc.ma_suat
      `);
    if (sRes.recordset.length) {
      maSuat = sRes.recordset[0].ma_suat;
      maPhong = sRes.recordset[0].ma_phong;
    } else {
      const anyS = await p.request().query('SELECT TOP 1 ma_suat, ma_phong FROM suat_chieu ORDER BY ma_suat');
      if (!anyS.recordset.length) return;
      maSuat = anyS.recordset[0].ma_suat;
      maPhong = anyS.recordset[0].ma_phong;
    }
  }

  // Tìm ma_kh từ ma_khach (ma_tk) hoặc email
  let maKh = null;
  if (o.ma_khach) {
    const khRes = await p.request().input('mtk', sql.Int, Number(o.ma_khach)).query('SELECT ma_kh FROM khach_hang WHERE ma_tk = @mtk');
    if (khRes.recordset.length) maKh = khRes.recordset[0].ma_kh;
  }
  if (!maKh && o.email_khach) {
    const khRes = await p.request()
      .input('em', sql.NVarChar(100), o.email_khach.trim().toLowerCase())
      .query('SELECT kh.ma_kh FROM khach_hang kh JOIN tai_khoan tk ON kh.ma_tk = tk.ma_tk WHERE LOWER(tk.email) = @em');
    if (khRes.recordset.length) maKh = khRes.recordset[0].ma_kh;
  }

  // Tìm ma_km từ o.ma_km (mã code)
  let maKm = null;
  if (o.ma_km) {
    const kmRes = await p.request().input('c', sql.VarChar(30), String(o.ma_km).trim().toUpperCase())
      .query('SELECT ma_km FROM khuyen_mai WHERE UPPER(ma_code) = @c');
    if (kmRes.recordset.length) maKm = kmRes.recordset[0].ma_km;
  }

  const tongGoc = Number(o.tien_ve || 0) + Number(o.tien_combo || 0) || (Number(o.tong_tien || 0) + Number(o.giam_gia || 0));
  const tienGiam = Number(o.giam_gia || 0);
  const tongTien = Number(o.tong_tien || 0);
  const ngayTao = o.ngay_tao ? new Date(o.ngay_tao.replace(' ', 'T')) : new Date();

  const existDon = await p.request().input('mcd', sql.VarChar(20), maCodeDon).query('SELECT ma_don FROM don_dat_ve WHERE ma_code_don = @mcd');
  let maDonSql;

  if (existDon.recordset.length) {
    maDonSql = existDon.recordset[0].ma_don;
    await p.request()
      .input('id', sql.Int, maDonSql)
      .input('st', sql.VarChar(20), statusSql)
      .input('ds', sql.Bit, o.da_soat ? 1 : 0)
      .input('tgs', sql.NVarChar(50), o.thoi_gian_soat || null)
      .input('tgh', sql.NVarChar(50), o.thoi_gian_huy || null)
      .query(`
        UPDATE don_dat_ve
        SET trang_thai = @st, da_soat = @ds, thoi_gian_soat = @tgs, thoi_gian_huy = @tgh
        WHERE ma_don = @id
      `);
    // Đồng bộ trạng thái bảng ve
    const veStatus = statusSql === 'DaHuy' ? 'DaHuy' : (o.da_soat ? 'DaDung' : 'ChuaDung');
    await p.request()
      .input('id', sql.Int, maDonSql)
      .input('vst', sql.VarChar(20), veStatus)
      .query('UPDATE ve SET trang_thai = @vst WHERE ma_don = @id');
  } else {
    const ins = await p.request()
      .input('mcd', sql.VarChar(20), maCodeDon)
      .input('kh', sql.Int, maKh)
      .input('ms', sql.Int, maSuat)
      .input('km', sql.Int, maKm)
      .input('kb', sql.VarChar(10), kenh)
      .input('tg', sql.Decimal(12, 0), tongGoc)
      .input('gg', sql.Decimal(12, 0), tienGiam)
      .input('tt', sql.Decimal(12, 0), tongTien)
      .input('st', sql.VarChar(20), statusSql)
      .input('nt', sql.DateTime2, isNaN(ngayTao.getTime()) ? new Date() : ngayTao)
      .input('em', sql.NVarChar(100), o.email_khach || '')
      .input('cb', sql.NVarChar(sql.MAX), JSON.stringify(o.combos || []))
      .input('gh', sql.NVarChar(sql.MAX), JSON.stringify(o.ghe || []))
      .input('qr', sql.NVarChar(128), o.ma_qr || maCodeDon)
      .input('ds', sql.Bit, o.da_soat ? 1 : 0)
      .input('tgs', sql.NVarChar(50), o.thoi_gian_soat || null)
      .input('tgh', sql.NVarChar(50), o.thoi_gian_huy || null)
      .input('kmc', sql.VarChar(30), o.ma_km || null)
      .query(`
        INSERT INTO don_dat_ve (
          ma_code_don, ma_kh, ma_suat, ma_km, kenh_ban, tong_tien_goc, tien_giam, tong_tien,
          trang_thai, ngay_tao, email_khach, combos_json, ghe_json, ma_qr, da_soat, thoi_gian_soat, thoi_gian_huy, ma_km_code
        )
        VALUES (
          @mcd, @kh, @ms, @km, @kb, @tg, @gg, @tt,
          @st, @nt, @em, @cb, @gh, @qr, @ds, @tgs, @tgh, @kmc
        );
        SELECT SCOPE_IDENTITY() AS ma_don;
      `);
    maDonSql = ins.recordset[0].ma_don;

    // Thêm từng vé vào bảng ve
    const seats = Array.isArray(o.ghe) ? o.ghe : [];
    const veStatus = statusSql === 'DaHuy' ? 'DaHuy' : (o.da_soat ? 'DaDung' : 'ChuaDung');
    for (const sCode of seats) {
      const maGhe = await resolveSeatId(p, maPhong, sCode);
      if (!maGhe) continue;
      const isVip = ['C', 'D', 'E'].includes(String(sCode)[0]);
      const giaVe = isVip ? 90000 : 60000;
      const veQr = `${o.ma_qr || maCodeDon}_${sCode}`.slice(0, 64);
      await p.request()
        .input('md', sql.Int, maDonSql)
        .input('ms', sql.Int, maSuat)
        .input('mg', sql.Int, maGhe)
        .input('gv', sql.Decimal(12, 0), giaVe)
        .input('qr', sql.VarChar(64), veQr)
        .input('vst', sql.VarChar(20), veStatus)
        .query(`
          IF NOT EXISTS (SELECT 1 FROM ve WHERE ma_qr = @qr)
            INSERT INTO ve (ma_don, ma_suat, ma_ghe, gia_ve, ma_qr, trang_thai)
            VALUES (@md, @ms, @mg, @gv, @qr, @vst)
        `);
    }

    // Ghi nhận thanh_toan
    await p.request()
      .input('md', sql.Int, maDonSql)
      .input('pm', sql.VarChar(20), kenh === 'Online' ? 'QR' : 'TienMat')
      .input('tt', sql.Decimal(12, 0), tongTien)
      .query(`INSERT INTO thanh_toan (ma_don, loai, phuong_thuc, so_tien, trang_thai) VALUES (@md, 'MuaVe', @pm, @tt, 'ThanhCong')`);
  }
}

async function syncDonDatVesToSql(p, orders) {
  if (!Array.isArray(orders)) return;
  for (const o of orders) {
    if (!o || !o.ma_don) continue;
    await syncSingleOrderToSql(p, o);
  }
}

async function syncGiuGheToSql(p, holdMap) {
  await p.request().query('DELETE FROM giu_ghe WHERE het_han <= SYSUTCDATETIME()');
  if (!holdMap || typeof holdMap !== 'object') return;
  await p.request().query('DELETE FROM giu_ghe');
  for (const suatKey of Object.keys(holdMap)) {
    const maSuat = Number(suatKey);
    if (!maSuat) continue;
    const sRes = await p.request().input('ms', sql.Int, maSuat).query('SELECT ma_phong FROM suat_chieu WHERE ma_suat = @ms');
    if (!sRes.recordset.length) continue;
    const maPhong = sRes.recordset[0].ma_phong;
    const suatHolds = holdMap[suatKey] || {};
    for (const seatCode of Object.keys(suatHolds)) {
      const h = suatHolds[seatCode];
      if (!h || !h.expiresAt || h.expiresAt <= Date.now()) continue;
      const maGhe = await resolveSeatId(p, maPhong, seatCode);
      if (!maGhe) continue;
      await p.request()
        .input('ms', sql.Int, maSuat)
        .input('mg', sql.Int, maGhe)
        .input('hh', sql.DateTime2, new Date(h.expiresAt))
        .input('ctx', sql.VarChar(20), h.context || 'customer')
        .input('tid', sql.VarChar(80), h.tabId || null)
        .input('uid', sql.Int, h.userId ? Number(h.userId) : null)
        .query(`
          INSERT INTO giu_ghe (ma_suat, ma_ghe, ma_don, het_han, context, tab_id, user_id)
          VALUES (@ms, @mg, NULL, @hh, @ctx, @tid, @uid)
        `);
    }
  }
}

async function getFullState() {
  const p = await getPool();
  // Dọn các giữ ghế đã hết hạn trên SQL Server trước khi đọc
  const purged = await p.request().query('DELETE FROM giu_ghe WHERE het_han <= SYSUTCDATETIME(); SELECT @@ROWCOUNT AS cnt;');
  if (purged.recordset[0] && purged.recordset[0].cnt > 0) {
    await bumpSyncVersion(p);
  }

  const [
    tkRes, tlRes, cbRes, kmRes, phRes, ptlRes, pcRes, gheRes, scRes, ddvRes, veRes, ggRes, cfgRes
  ] = await Promise.all([
    p.request().query(`
      SELECT tk.ma_tk, tk.email, tk.so_dien_thoai, tk.mat_khau, tk.mat_khau_hash, tk.vai_tro, tk.trang_thai,
             kh.ho_ten AS kh_ten, kh.ma_so_sv_cb,
             nv.ho_ten AS nv_ten, nv.chuc_vu, nv.ma_nv_code
      FROM tai_khoan tk
      LEFT JOIN khach_hang kh ON tk.ma_tk = kh.ma_tk
      LEFT JOIN nhan_vien nv ON tk.ma_tk = nv.ma_tk
      ORDER BY tk.ma_tk
    `),
    p.request().query('SELECT ma_the_loai, ten_the_loai FROM the_loai ORDER BY ma_the_loai'),
    p.request().query('SELECT ma_combo, ten_combo, mo_ta, gia, trang_thai FROM combo ORDER BY ma_combo'),
    p.request().query('SELECT ma_km, ma_code, ten_km, loai_giam, gia_tri, chi_sv, vo_han, doi_tuong_ap_dung, mo_ta, trang_thai FROM khuyen_mai ORDER BY ma_km'),
    p.request().query('SELECT * FROM phim ORDER BY ma_phim'),
    p.request().query('SELECT ma_phim, ma_the_loai FROM phim_the_loai'),
    p.request().query('SELECT ma_phong, ma_rap, ten_phong, so_hang, so_ghe_moi_hang, trang_thai FROM phong_chieu ORDER BY ma_phong'),
    p.request().query('SELECT ma_ghe, ma_phong, hang, so, su_dung FROM ghe ORDER BY ma_phong, hang, so'),
    p.request().query(`
      SELECT sc.ma_suat, sc.ma_phim, ph.ten_phim, sc.ma_phong, pc.ten_phong,
             sc.gio_bat_dau, sc.gio_ket_thuc, sc.bang_gia, sc.trang_thai
      FROM suat_chieu sc
      LEFT JOIN phim ph ON sc.ma_phim = ph.ma_phim
      LEFT JOIN phong_chieu pc ON sc.ma_phong = pc.ma_phong
      ORDER BY sc.ma_suat
    `),
    p.request().query(`
      SELECT d.*, kh.ma_tk AS user_ma_tk, ph.ten_phim, pc.ten_phong, sc.gio_bat_dau AS suat_bat_dau
      FROM don_dat_ve d
      LEFT JOIN khach_hang kh ON d.ma_kh = kh.ma_kh
      LEFT JOIN suat_chieu sc ON d.ma_suat = sc.ma_suat
      LEFT JOIN phim ph ON sc.ma_phim = ph.ma_phim
      LEFT JOIN phong_chieu pc ON sc.ma_phong = pc.ma_phong
      ORDER BY d.ngay_tao DESC, d.ma_don DESC
    `),
    p.request().query(`
      SELECT v.ma_suat, g.hang, g.so, v.trang_thai
      FROM ve v
      JOIN ghe g ON v.ma_ghe = g.ma_ghe
      WHERE v.trang_thai <> 'DaHuy'
    `),
    p.request().query(`
      SELECT gg.ma_suat, g.hang, g.so, gg.het_han, gg.context, gg.tab_id, gg.user_id
      FROM giu_ghe gg
      JOIN ghe g ON gg.ma_ghe = g.ma_ghe
      WHERE gg.het_han > SYSUTCDATETIME()
    `),
    p.request().query('SELECT cfg_key, cfg_val FROM app_config')
  ]);

  const cfgMap = {};
  cfgRes.recordset.forEach(r => {
    try { cfgMap[r.cfg_key] = JSON.parse(r.cfg_val); } catch (e) { cfgMap[r.cfg_key] = r.cfg_val; }
  });

  const tai_khoans = tkRes.recordset.map(r => ({
    ma_tk: r.ma_tk,
    email: r.email,
    sdt: r.so_dien_thoai || '',
    mat_khau: r.mat_khau || '123456',
    vai_tro: r.vai_tro,
    trang_thai: r.trang_thai === 'Hoat dong' ? 'HoatDong' : r.trang_thai,
    ho_ten: r.kh_ten || r.nv_ten || r.email,
    ma_so_sv_cb: r.ma_so_sv_cb || null,
    chuc_vu: r.chuc_vu || undefined,
    ma_nv_code: r.ma_nv_code || undefined
  }));

  const the_loais = tlRes.recordset.map(r => ({ ma_the_loai: r.ma_the_loai, ten: r.ten_the_loai }));
  const combos = cbRes.recordset.map(r => ({
    ma_combo: r.ma_combo,
    ten_combo: r.ten_combo,
    ten: r.ten_combo,
    mo_ta: r.mo_ta || '',
    gia: Number(r.gia) || 0,
    trang_thai: r.trang_thai
  }));
  const khuyen_mais = kmRes.recordset.map(r => ({
    ma_km: r.ma_km,
    ma_code: r.ma_code,
    ten_km: r.ten_km,
    loai_giam: r.loai_giam,
    gia_tri: Number(r.gia_tri) || 0,
    chi_sv: Boolean(r.chi_sv) || r.doi_tuong_ap_dung === 'SVTDMU',
    vo_han: Boolean(r.vo_han) || String(r.ma_code).toUpperCase() === 'SVTDMU10',
    mo_ta: r.mo_ta || '',
    trang_thai: r.trang_thai
  }));

  const genreByMovie = {};
  ptlRes.recordset.forEach(r => {
    if (!genreByMovie[r.ma_phim]) genreByMovie[r.ma_phim] = [];
    genreByMovie[r.ma_phim].push(r.ma_the_loai);
  });

  const phims = phRes.recordset.map(r => ({
    ma_phim: r.ma_phim,
    ten_phim: r.ten_phim,
    thoi_luong: r.thoi_luong,
    do_tuoi: r.do_tuoi,
    the_loais: genreByMovie[r.ma_phim] || [],
    quoc_gia: r.quoc_gia || 'Việt Nam',
    diem: r.diem ? Number(r.diem) : 8.0,
    dao_dien: r.dao_dien || '',
    dien_vien: r.dien_vien || '',
    mo_ta: r.mo_ta || '',
    poster_url: r.poster_url || '',
    trailer_url: r.trailer_url || '',
    ngay_khoi_chieu: formatSqlDate(r.ngay_khoi_chieu),
    trang_thai: r.trang_thai
  }));

  const phong_chieus = pcRes.recordset.map(r => ({
    ma_phong: r.ma_phong,
    ten_phong: r.ten_phong,
    ma_rap: r.ma_rap,
    so_hang: r.so_hang || 5,
    so_ghe_moi_hang: r.so_ghe_moi_hang || 8,
    trang_thai: r.trang_thai
  }));

  const ghe_bao_tri = {};
  phong_chieus.forEach(pc => { ghe_bao_tri[pc.ma_phong] = []; });
  gheRes.recordset.forEach(g => {
    if (g.su_dung === false || g.su_dung === 0) {
      if (!ghe_bao_tri[g.ma_phong]) ghe_bao_tri[g.ma_phong] = [];
      ghe_bao_tri[g.ma_phong].push(`${String(g.hang).trim()}${g.so}`);
    }
  });

  const suat_chieus = scRes.recordset.map(s => ({
    ma_suat: s.ma_suat,
    ma_phim: s.ma_phim,
    ten_phim: s.ten_phim,
    ma_phong: s.ma_phong,
    ten_phong: s.ten_phong,
    ngay_chieu: formatSqlDate(s.gio_bat_dau),
    gio_bat_dau: formatSqlTime(s.gio_bat_dau),
    gio_ket_thuc: formatSqlTime(s.gio_ket_thuc),
    bang_gia: s.bang_gia || 'Bảng giá chuẩn 2026',
    trang_thai: s.trang_thai
  }));

  const don_dat_ves = ddvRes.recordset.map(d => {
    let ghe = [];
    let combos = [];
    try { ghe = JSON.parse(d.ghe_json || '[]'); } catch (e) {}
    try { combos = JSON.parse(d.combos_json || '[]'); } catch (e) {}
    const ngayChieu = formatSqlDate(d.suat_bat_dau);
    const gioBD = formatSqlTime(d.suat_bat_dau);
    return {
      ma_don: d.ma_code_don,
      ma_suat: d.ma_suat,
      ten_phim: d.ten_phim || '',
      suat_chieu: `${gioBD} - ${ngayChieu}`,
      ngay_chieu: ngayChieu,
      gio_bat_dau: gioBD,
      phong: d.ten_phong || 'Phòng 01',
      ghe,
      combos,
      tien_ve: Number(d.tong_tien_goc) || 0,
      giam_gia: Number(d.tien_giam) || 0,
      ma_km: d.ma_km_code || null,
      tong_tien: Number(d.tong_tien) || 0,
      trang_thai: d.trang_thai === 'DaHuy' ? 'Đã hủy' : 'Đã thanh toán',
      kenh_ban: d.kenh_ban === 'Online' ? 'Online' : 'Tại quầy',
      email_khach: d.email_khach || '',
      ma_khach: d.user_ma_tk || null,
      ngay_tao: formatSqlDateTime(d.ngay_tao),
      ma_qr: d.ma_qr || d.ma_code_don,
      da_soat: Boolean(d.da_soat),
      thoi_gian_soat: d.thoi_gian_soat || undefined,
      thoi_gian_huy: d.thoi_gian_huy || undefined
    };
  });

  const ghe_da_ban = {};
  const seedSold = cfgMap.seed_sold_seats || {};
  Object.keys(seedSold).forEach(k => {
    ghe_da_ban[k] = [...(seedSold[k] || [])];
  });
  veRes.recordset.forEach(v => {
    const code = `${String(v.hang).trim()}${v.so}`;
    if (!ghe_da_ban[v.ma_suat]) ghe_da_ban[v.ma_suat] = [];
    if (!ghe_da_ban[v.ma_suat].includes(code)) ghe_da_ban[v.ma_suat].push(code);
  });

  const ghe_dang_giu = {};
  ggRes.recordset.forEach(g => {
    const seatCode = `${String(g.hang).trim()}${g.so}`;
    if (!ghe_dang_giu[g.ma_suat]) ghe_dang_giu[g.ma_suat] = {};
    ghe_dang_giu[g.ma_suat][seatCode] = {
      context: g.context || 'customer',
      tabId: g.tab_id || '',
      userId: g.user_id || null,
      expiresAt: new Date(g.het_han).getTime()
    };
  });

  return {
    version: Number(cfgMap.sync_version || 1),
    tables: {
      raps: cfgMap.raps || [],
      the_loais,
      bang_gia_ghe: cfgMap.bang_gia_ghe || { thuong: 60000, vip: 90000 },
      combos,
      khuyen_mais,
      tai_khoans,
      phims,
      phong_chieus,
      suat_chieus,
      ghe_da_ban,
      ghe_bao_tri,
      ghe_dang_giu,
      don_dat_ves,
      da_dung_khuyen_mai: cfgMap.da_dung_khuyen_mai || []
    }
  };
}

async function saveTable(table, data) {
  return enqueueWrite(async () => {
    const p = await getPool();
    if (table === 'tai_khoans') await syncTaiKhoansToSql(p, data);
    else if (table === 'combos') await syncCombosToSql(p, data);
    else if (table === 'khuyen_mais') await syncKhuyenMaisToSql(p, data);
    else if (table === 'phims') await syncPhimsToSql(p, data);
    else if (table === 'phong_chieus') await syncPhongChieusToSql(p, data, null);
    else if (table === 'ghe_bao_tri') await syncPhongChieusToSql(p, null, data);
    else if (table === 'suat_chieus') await syncSuatChieusToSql(p, data);
    else if (table === 'don_dat_ves') await syncDonDatVesToSql(p, data);
    else if (table === 'ghe_dang_giu') await syncGiuGheToSql(p, data);
    else if (table === 'ghe_da_ban') {
      // Cập nhật phần ghế seed nếu có thay đổi trực tiếp trên ghe_da_ban
      const veRes = await p.request().query(`
        SELECT v.ma_suat, g.hang, g.so FROM ve v JOIN ghe g ON v.ma_ghe = g.ma_ghe WHERE v.trang_thai <> 'DaHuy'
      `);
      const veMap = {};
      veRes.recordset.forEach(r => {
        if (!veMap[r.ma_suat]) veMap[r.ma_suat] = new Set();
        veMap[r.ma_suat].add(`${String(r.hang).trim()}${r.so}`);
      });
      const extraSeed = {};
      Object.keys(data || {}).forEach(k => {
        const list = (data[k] || []).filter(s => !(veMap[k] && veMap[k].has(s)));
        if (list.length) extraSeed[k] = list;
      });
      await setAppConfig(p, 'seed_sold_seats', extraSeed);
    } else if (['bang_gia_ghe', 'da_dung_khuyen_mai', 'raps'].includes(table)) {
      await setAppConfig(p, table, data);
    }
    const version = await bumpSyncVersion(p);
    return { ok: true, version };
  });
}

async function acquireSeatHold({ ma_suat, seat_id, context, tab_id, user_id, expires_at }) {
  return enqueueWrite(async () => {
    const p = await getPool();
    await p.request().query('DELETE FROM giu_ghe WHERE het_han <= SYSUTCDATETIME()');

    const suatRes = await p.request().input('ms', sql.Int, Number(ma_suat)).query('SELECT ma_phong FROM suat_chieu WHERE ma_suat = @ms');
    if (!suatRes.recordset.length) return { ok: false, reason: 'not_found' };
    const maPhong = suatRes.recordset[0].ma_phong;
    const maGhe = await resolveSeatId(p, maPhong, seat_id);
    if (!maGhe) return { ok: false, reason: 'seat_not_found' };

    // Kiểm tra đã bán trong bảng ve hoặc seed_sold_seats
    const soldVe = await p.request()
      .input('ms', sql.Int, Number(ma_suat))
      .input('mg', sql.Int, maGhe)
      .query(`SELECT 1 FROM ve WHERE ma_suat = @ms AND ma_ghe = @mg AND trang_thai <> 'DaHuy'`);
    const seedSold = (await getAppConfig(p, 'seed_sold_seats', {})) || {};
    if (soldVe.recordset.length || (seedSold[ma_suat] && seedSold[ma_suat].includes(seat_id))) {
      return { ok: false, reason: 'sold' };
    }

    // Kiểm tra giữ ghế hiện có
    const holdRes = await p.request()
      .input('ms', sql.Int, Number(ma_suat))
      .input('mg', sql.Int, maGhe)
      .query('SELECT het_han, context, tab_id, user_id FROM giu_ghe WHERE ma_suat = @ms AND ma_ghe = @mg AND het_han > SYSUTCDATETIME()');

    if (holdRes.recordset.length) {
      const h = holdRes.recordset[0];
      const mine = (h.context === context) && (
        context === 'staff'
          ? h.tab_id === tab_id
          : (h.user_id != null ? (user_id != null && Number(h.user_id) === Number(user_id)) : (h.tab_id === tab_id))
      );
      if (!mine) {
        return { ok: false, reason: 'held', expiresAt: new Date(h.het_han).getTime() };
      }
    }

    const expDate = new Date(expires_at || (Date.now() + 10 * 60 * 1000));
    await p.request()
      .input('ms', sql.Int, Number(ma_suat))
      .input('mg', sql.Int, maGhe)
      .input('hh', sql.DateTime2, expDate)
      .input('ctx', sql.VarChar(20), context || 'customer')
      .input('tid', sql.VarChar(80), tab_id || null)
      .input('uid', sql.Int, user_id ? Number(user_id) : null)
      .query(`
        IF EXISTS (SELECT 1 FROM giu_ghe WHERE ma_suat = @ms AND ma_ghe = @mg)
          UPDATE giu_ghe SET het_han = @hh, context = @ctx, tab_id = @tid, user_id = @uid WHERE ma_suat = @ms AND ma_ghe = @mg
        ELSE
          INSERT INTO giu_ghe (ma_suat, ma_ghe, ma_don, het_han, context, tab_id, user_id)
          VALUES (@ms, @mg, NULL, @hh, @ctx, @tid, @uid)
      `);

    const version = await bumpSyncVersion(p);
    return { ok: true, expiresAt: expDate.getTime(), version };
  });
}

async function releaseSeatHolds({ ma_suat, seats, context, tab_id, user_id }) {
  return enqueueWrite(async () => {
    const p = await getPool();
    const suatRes = await p.request().input('ms', sql.Int, Number(ma_suat)).query('SELECT ma_phong FROM suat_chieu WHERE ma_suat = @ms');
    if (!suatRes.recordset.length) return { ok: true };
    const maPhong = suatRes.recordset[0].ma_phong;

    for (const sCode of (seats || [])) {
      const maGhe = await resolveSeatId(p, maPhong, sCode);
      if (!maGhe) continue;
      if (context === 'staff') {
        await p.request()
          .input('ms', sql.Int, Number(ma_suat))
          .input('mg', sql.Int, maGhe)
          .input('tid', sql.VarChar(80), tab_id || '')
          .query(`DELETE FROM giu_ghe WHERE ma_suat=@ms AND ma_ghe=@mg AND context='staff' AND tab_id=@tid`);
      } else if (user_id != null) {
        await p.request()
          .input('ms', sql.Int, Number(ma_suat))
          .input('mg', sql.Int, maGhe)
          .input('uid', sql.Int, Number(user_id))
          .query(`DELETE FROM giu_ghe WHERE ma_suat=@ms AND ma_ghe=@mg AND context='customer' AND user_id=@uid`);
      } else {
        await p.request()
          .input('ms', sql.Int, Number(ma_suat))
          .input('mg', sql.Int, maGhe)
          .input('tid', sql.VarChar(80), tab_id || '')
          .query(`DELETE FROM giu_ghe WHERE ma_suat=@ms AND ma_ghe=@mg AND context='customer' AND user_id IS NULL AND tab_id=@tid`);
      }
    }
    const version = await bumpSyncVersion(p);
    return { ok: true, version };
  });
}

async function claimGuestHolds({ tab_id, user_id }) {
  if (!tab_id || !user_id) return { ok: true };
  return enqueueWrite(async () => {
    const p = await getPool();
    await p.request()
      .input('tid', sql.VarChar(80), tab_id)
      .input('uid', sql.Int, Number(user_id))
      .query(`UPDATE giu_ghe SET user_id = @uid WHERE context = 'customer' AND user_id IS NULL AND tab_id = @tid AND het_han > SYSUTCDATETIME()`);
    const version = await bumpSyncVersion(p);
    return { ok: true, version };
  });
}

async function registerAccountAtomic({ ho_ten, email, sdt, ma_so_sv_cb, mat_khau }) {
  return enqueueWrite(async () => {
    const p = await getPool();
    const cleanEmail = String(email || '').trim().toLowerCase();
    const cleanPhone = String(sdt || '').replace(/\s+/g, '');
    const cleanMssv = ma_so_sv_cb ? String(ma_so_sv_cb).trim().toUpperCase() : null;
    const pass = String(mat_khau || '');

    const dupEmail = await p.request().input('em', sql.NVarChar(100), cleanEmail)
      .query('SELECT 1 FROM tai_khoan WHERE LOWER(email) = @em');
    if (dupEmail.recordset.length) {
      return { ok: false, message: 'Email này đã tồn tại trong hệ thống!' };
    }

    const dupPhone = await p.request().input('sd', sql.VarChar(15), cleanPhone)
      .query(`SELECT 1 FROM tai_khoan WHERE REPLACE(ISNULL(so_dien_thoai, ''), ' ', '') = @sd`);
    if (dupPhone.recordset.length) {
      return { ok: false, message: 'Số điện thoại này đã được đăng ký cho tài khoản khác! Mỗi SĐT chỉ được đăng ký 1 tài khoản duy nhất.' };
    }

    if (cleanMssv) {
      const dupMssv = await p.request().input('ms', sql.VarChar(20), cleanMssv)
        .query('SELECT 1 FROM khach_hang WHERE UPPER(LTRIM(RTRIM(ISNULL(ma_so_sv_cb, \'\')))) = @ms');
      if (dupMssv.recordset.length) {
        return { ok: false, message: 'Mã số sinh viên (MSSV) này đã được dùng cho tài khoản khác! Mỗi MSSV chỉ dùng duy nhất cho 1 tài khoản sinh viên.' };
      }
    }

    const ins = await p.request()
      .input('email', sql.NVarChar(100), String(email || '').trim())
      .input('sdt', sql.VarChar(15), cleanPhone)
      .input('hash', sql.VarChar(255), sha256(pass))
      .input('pass', sql.NVarChar(255), pass)
      .input('name', sql.NVarChar(100), String(ho_ten || '').trim())
      .input('mssv', sql.VarChar(20), cleanMssv)
      .input('dt', sql.VarChar(20), cleanMssv ? 'SVTDMU' : 'BenNgoai')
      .query(`
        INSERT INTO tai_khoan (email, so_dien_thoai, mat_khau_hash, mat_khau, vai_tro, trang_thai)
        VALUES (@email, @sdt, @hash, @pass, 'KhachHang', 'HoatDong');
        DECLARE @id INT = SCOPE_IDENTITY();
        INSERT INTO khach_hang (ma_tk, ho_ten, ma_so_sv_cb, doi_tuong)
        VALUES (@id, @name, @mssv, @dt);
        SELECT @id AS ma_tk;
      `);

    const newId = ins.recordset[0].ma_tk;
    const version = await bumpSyncVersion(p);
    return {
      ok: true,
      version,
      user: {
        ma_tk: newId,
        email: String(email || '').trim(),
        sdt: cleanPhone,
        mat_khau: pass,
        vai_tro: 'KhachHang',
        trang_thai: 'HoatDong',
        ho_ten: String(ho_ten || '').trim(),
        ma_so_sv_cb: cleanMssv
      }
    };
  });
}

async function createOrderAtomic({ order, context, tab_id, user_id }) {
  return enqueueWrite(async () => {
    const p = await getPool();
    await p.request().query('DELETE FROM giu_ghe WHERE het_han <= SYSUTCDATETIME()');

    const maSuat = Number(order.ma_suat);
    const suatRes = await p.request().input('ms', sql.Int, maSuat).query('SELECT ma_phong, gio_bat_dau FROM suat_chieu WHERE ma_suat = @ms');
    if (!suatRes.recordset.length) {
      return { ok: false, message: 'Không tìm thấy suất chiếu!' };
    }
    const maPhong = suatRes.recordset[0].ma_phong;
    if (new Date(suatRes.recordset[0].gio_bat_dau).getTime() <= Date.now()) {
      return { ok: false, message: 'Suất chiếu này đã qua giờ chiếu, không thể đặt vé!' };
    }

    const seats = Array.isArray(order.ghe) ? order.ghe : [];
    const seedSold = (await getAppConfig(p, 'seed_sold_seats', {})) || {};
    for (const sCode of seats) {
      const maGhe = await resolveSeatId(p, maPhong, sCode);
      if (!maGhe) return { ok: false, message: `Ghế ${sCode} không hợp lệ!` };

      const soldVe = await p.request().input('ms', sql.Int, maSuat).input('mg', sql.Int, maGhe)
        .query(`SELECT 1 FROM ve WHERE ma_suat = @ms AND ma_ghe = @mg AND trang_thai <> 'DaHuy'`);
      if (soldVe.recordset.length || (seedSold[maSuat] && seedSold[maSuat].includes(sCode))) {
        return { ok: false, message: `Ghế ${sCode} vừa được đặt bởi người khác!` };
      }

      const holdRes = await p.request().input('ms', sql.Int, maSuat).input('mg', sql.Int, maGhe)
        .query('SELECT het_han, context, tab_id, user_id FROM giu_ghe WHERE ma_suat = @ms AND ma_ghe = @mg AND het_han > SYSUTCDATETIME()');
      if (holdRes.recordset.length) {
        const h = holdRes.recordset[0];
        const mine = (h.context === context) && (
          context === 'staff'
            ? h.tab_id === tab_id
            : (h.user_id != null ? (user_id != null && Number(h.user_id) === Number(user_id)) : (h.tab_id === tab_id))
        );
        if (!mine) {
          return { ok: false, message: `Ghế ${sCode} đang được người khác giữ!` };
        }
      }
    }

    await syncSingleOrderToSql(p, order);

    // Giải phóng ghế giữ trong giu_ghe
    for (const sCode of seats) {
      const maGhe = await resolveSeatId(p, maPhong, sCode);
      if (maGhe) {
        await p.request().input('ms', sql.Int, maSuat).input('mg', sql.Int, maGhe)
          .query('DELETE FROM giu_ghe WHERE ma_suat = @ms AND ma_ghe = @mg');
      }
    }

    // Ghi nhận mã khuyến mãi nếu không phải SVTDMU10
    if (order.ma_km && String(order.ma_km).trim().toUpperCase() !== 'SVTDMU10' && user_id) {
      const usedList = (await getAppConfig(p, 'da_dung_khuyen_mai', [])) || [];
      usedList.push({
        ma_tk: Number(user_id),
        email: String(order.email_khach || '').trim().toLowerCase(),
        ma_code: String(order.ma_km).trim().toUpperCase(),
        ma_don: order.ma_don,
        thoi_gian: new Date().toISOString()
      });
      await setAppConfig(p, 'da_dung_khuyen_mai', usedList);
    }

    const version = await bumpSyncVersion(p);
    return { ok: true, version };
  });
}

async function cancelOrderAtomic({ ma_don, user_id, email }) {
  return enqueueWrite(async () => {
    const p = await getPool();
    const res = await p.request().input('mcd', sql.VarChar(20), ma_don).query(`
      SELECT d.ma_don, d.trang_thai, d.da_soat, d.email_khach, kh.ma_tk AS user_ma_tk, sc.gio_bat_dau
      FROM don_dat_ve d
      LEFT JOIN khach_hang kh ON d.ma_kh = kh.ma_kh
      LEFT JOIN suat_chieu sc ON d.ma_suat = sc.ma_suat
      WHERE d.ma_code_don = @mcd
    `);
    if (!res.recordset.length) return { ok: false, message: 'Không tìm thấy đơn vé!' };
    const row = res.recordset[0];

    const isOwner = (row.user_ma_tk && user_id && Number(row.user_ma_tk) === Number(user_id)) ||
                    (row.email_khach && email && row.email_khach.trim().toLowerCase() === String(email).trim().toLowerCase());
    if (!isOwner) return { ok: false, message: 'Bạn không có quyền hủy vé này!' };
    if (row.trang_thai === 'DaHuy') return { ok: false, message: 'Vé đã bị hủy trước đó!' };
    if (row.da_soat) return { ok: false, message: 'Vé đã được soát vào phòng chiếu, không thể hủy!' };

    const showDt = new Date(row.gio_bat_dau);
    if (showDt.getTime() - Date.now() < 5 * 60 * 60 * 1000) {
      return { ok: false, message: 'Chỉ được hủy vé trước giờ chiếu ít nhất 5 tiếng!' };
    }

    const huyTime = formatSqlDateTime(new Date());
    await p.request()
      .input('id', sql.Int, row.ma_don)
      .input('tgh', sql.NVarChar(50), huyTime)
      .query(`
        UPDATE don_dat_ve SET trang_thai = 'DaHuy', thoi_gian_huy = @tgh WHERE ma_don = @id;
        UPDATE ve SET trang_thai = 'DaHuy' WHERE ma_don = @id;
      `);

    const usedList = (await getAppConfig(p, 'da_dung_khuyen_mai', [])) || [];
    const nextUsed = usedList.filter(u => u.ma_don !== ma_don);
    if (nextUsed.length !== usedList.length) {
      await setAppConfig(p, 'da_dung_khuyen_mai', nextUsed);
    }

    const version = await bumpSyncVersion(p);
    return { ok: true, thoi_gian_huy: huyTime, version };
  });
}

async function getSyncVersion() {
  const p = await getPool();
  const purged = await p.request().query('DELETE FROM giu_ghe WHERE het_han <= SYSUTCDATETIME(); SELECT @@ROWCOUNT AS cnt;');
  if (purged.recordset[0] && purged.recordset[0].cnt > 0) {
    return await bumpSyncVersion(p);
  }
  return Number(await getAppConfig(p, 'sync_version', 1)) || 1;
}

module.exports = {
  ensureSchemaAndSeed,
  getFullState,
  getSyncVersion,
  saveTable,
  acquireSeatHold,
  releaseSeatHolds,
  claimGuestHolds,
  registerAccountAtomic,
  createOrderAtomic,
  cancelOrderAtomic
};
