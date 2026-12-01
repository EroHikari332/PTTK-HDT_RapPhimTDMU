/**
 * ============================================================
 * DATABASE.JS - Cơ Sở Dữ Liệu Dùng Chung Cho Cả 3 Phân Hệ
 * Tương thích chuẩn 22 bảng theo báo cáo đồ án Rạp TDMU
 * Đồng bộ qua LocalStorage
 * Version: V4 (force reset khi nâng version)
 * ============================================================
 */

'use strict';

// VERSION KEY: Tăng số này để tự động reset toàn bộ dữ liệu
const DB_VERSION = 'TDMU_DB_VERSION_7';

function getLocalDateStr(offsetDays = 0) {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

const SEED_TODAY_STR = getLocalDateStr(0);
const SEED_TOMORROW_STR = getLocalDateStr(1);

const SEED_DATA_V3 = {
  // 1. Rạp
  raps: [
    { ma_rap: 1, ten_rap: 'Rạp TDMU - Cơ sở chính', dia_chi: '6 Trần Văn Ơn, Phú Hòa, Thủ Dầu Một', trang_thai: 'HoatDong' },
    { ma_rap: 2, ten_rap: 'Rạp TDMU - Cơ sở phụ', dia_chi: 'Khu B, Trường ĐH Thủ Dầu Một', trang_thai: 'HoatDong' }
  ],

  // 2. Thể loại
  the_loais: [
    { ma_the_loai: 1, ten: 'Hành động' },
    { ma_the_loai: 2, ten: 'Hài hước' },
    { ma_the_loai: 3, ten: 'Kinh dị' },
    { ma_the_loai: 4, ten: 'Tình cảm' },
    { ma_the_loai: 5, ten: 'Hoạt hình' },
    { ma_the_loai: 6, ten: 'Khoa học viễn tưởng' },
    { ma_the_loai: 7, ten: 'Tâm lý' },
    { ma_the_loai: 8, ten: 'Gia đình' }
  ],

  // 3. Bảng giá ghế: CHỈ CÒN THƯỜNG VÀ VIP, BỎ HOÀN TOÀN GHẾ ĐÔI!
  bang_gia_ghe: {
    thuong: 60000,
    vip: 90000
  },

  // 4. Combo bắp nước: ĐẦY ĐỦ TÊN (KHÔNG BỊ UNDEFINED)
  combos: [
    { ma_combo: 1, ten_combo: 'Combo 1 Bắp + 1 Nước', ten: 'Combo 1 Bắp + 1 Nước', mo_ta: '1 Bắp ngọt tiêu chuẩn + 1 Ly nước ngọt 22oz', gia: 55000, trang_thai: 'DangBan' },
    { ma_combo: 2, ten_combo: 'Combo 2 Bắp + 2 Nước', ten: 'Combo 2 Bắp + 2 Nước', mo_ta: '2 Bắp ngọt tiêu chuẩn + 2 Ly nước ngọt 22oz', gia: 95000, trang_thai: 'DangBan' },
    { ma_combo: 3, ten_combo: 'Combo Đặc Biệt (Bắp lớn + 2 Nước + Snack)', ten: 'Combo Đặc Biệt (Bắp lớn + 2 Nước + Snack)', mo_ta: '1 Bắp phô mai lớn + 2 Ly nước ngọt + 1 Snack khoai tây', gia: 120000, trang_thai: 'DangBan' }
  ],

  // 5. Khuyến mãi: SVTDMU10 dùng vô hạn cho tài khoản sinh viên
  khuyen_mais: [
    { ma_km: 1, ma_code: 'SVTDMU10', ten_km: 'Ưu đãi Sinh viên TDMU 10%', loai_giam: 'PhanTram', gia_tri: 10, chi_sv: true, vo_han: true, mo_ta: 'Giảm 10% vô hạn cho tài khoản có mã số sinh viên TDMU', trang_thai: 'HoatDong' }
  ],

  // 6. Tài khoản đăng nhập (Khách hàng, Nhân viên, Quản trị)
  tai_khoans: [
    { ma_tk: 1, email: 'khachhang@tdmu.edu.vn', sdt: '0912345678', mat_khau: '123456', vai_tro: 'KhachHang', trang_thai: 'HoatDong', ho_ten: 'Nguyễn Mạnh Dũng (SV)', ma_so_sv_cb: '2424802010310' },
    { ma_tk: 2, email: 'banve@tdmu.edu.vn', sdt: '0901000002', mat_khau: '123456', vai_tro: 'NhanVien', trang_thai: 'HoatDong', ho_ten: 'Phạm Minh Phúc', chuc_vu: 'NV Bán vé & Soát vé', ma_nv_code: 'NV001' },
    { ma_tk: 3, email: 'soatve@tdmu.edu.vn', sdt: '0901000003', mat_khau: '123456', vai_tro: 'NhanVien', trang_thai: 'HoatDong', ho_ten: 'Lê Hoàng Nam', chuc_vu: 'NV Soát vé phòng chiếu', ma_nv_code: 'NV002' },
    { ma_tk: 4, email: 'admin@tdmu.edu.vn', sdt: '0901000001', mat_khau: '123456', vai_tro: 'QuanLy', trang_thai: 'HoatDong', ho_ten: 'Trần Ngọc Vĩnh Phong', chuc_vu: 'Quản lý rạp', ma_nv_code: 'QL001' }
  ],

  // 7. Danh mục phim chuẩn (6 phim ban đầu)
  phims: [
    // ---------- 6 phim gốc ----------
    { ma_phim: 1, ten_phim: 'Đất Rừng Phương Nam', thoi_luong: 110, do_tuoi: 'T13', the_loais: [7, 1], quoc_gia: 'Việt Nam', diem: 8.1,
      dao_dien: 'Nguyễn Quang Dũng', dien_vien: 'Hạo Khang, Tuấn Trần, Trấn Thành, Hồng Ánh',
      mo_ta: 'Hành trình phiêu lưu tìm cha của cậu bé An cùng người dân Nam Bộ kiên cường trong phong trào kháng chiến.',
      poster_url: '', trailer_url: 'https://www.youtube.com/embed/TcMBFSGVi1c', ngay_khoi_chieu: '2026-11-18', trang_thai: 'DangChieu' },
    { ma_phim: 2, ten_phim: 'Mai', thoi_luong: 131, do_tuoi: 'T18', the_loais: [4, 7], quoc_gia: 'Việt Nam', diem: 7.6,
      dao_dien: 'Trấn Thành', dien_vien: 'Phương Anh Đào, Tuấn Trần, Uyển Ân',
      mo_ta: 'Câu chuyện tình yêu đầy trắc trở giữa Mai - người phụ nữ nhiều tổn thương và Dương - chàng trai trẻ lãng tử đào hoa.',
      poster_url: '', trailer_url: 'https://www.youtube.com/embed/LEjhY15eCx0', ngay_khoi_chieu: '2026-11-15', trang_thai: 'DangChieu' },
    { ma_phim: 3, ten_phim: 'Lật Mặt 7: Một Điều Ước', thoi_luong: 138, do_tuoi: 'P', the_loais: [7, 8], quoc_gia: 'Việt Nam', diem: 8.4,
      dao_dien: 'Lý Hải', dien_vien: 'Thanh Hiền, Trương Minh Cường, Đinh Y Nhung',
      mo_ta: 'Một câu chuyện cảm động và chân thực về sự hy sinh vô bờ bến của người mẹ già một mình nuôi đàn con khôn lớn.',
      poster_url: '', trailer_url: 'https://www.youtube.com/embed/73_1biulkYk', ngay_khoi_chieu: '2026-11-10', trang_thai: 'DangChieu' },
    { ma_phim: 4, ten_phim: 'Avatar 3: Lửa Và Tro Tàn', thoi_luong: 165, do_tuoi: 'T13', the_loais: [1, 6], quoc_gia: 'Mỹ', diem: 8.8,
      dao_dien: 'James Cameron', dien_vien: 'Sam Worthington, Zoe Saldana',
      mo_ta: 'Hành trình tiếp theo của Jake Sully khi khám phá bộ tộc Tro Tàn - tộc Na\'vi hiếu chiến tại vùng núi lửa Pandora.',
      poster_url: '', trailer_url: 'https://www.youtube.com/embed/TcMBFSGVi1c', ngay_khoi_chieu: '2026-12-25', trang_thai: 'SapChieu' },
    { ma_phim: 5, ten_phim: 'Deadpool & Wolverine', thoi_luong: 127, do_tuoi: 'T18', the_loais: [1, 2], quoc_gia: 'Mỹ', diem: 8.0,
      dao_dien: 'Shawn Levy', dien_vien: 'Ryan Reynolds, Hugh Jackman',
      mo_ta: 'Cặp đôi dị nhân lầy lội tái xuất trong vũ trụ điện ảnh Marvel để thực hiện nhiệm vụ giải cứu đa vũ trụ.',
      poster_url: '', trailer_url: 'https://www.youtube.com/embed/73_1biulkYk', ngay_khoi_chieu: '2026-12-01', trang_thai: 'SapChieu' },
    { ma_phim: 6, ten_phim: 'Thám Tử Lừng Danh Conan: Ngôi Sao 5 Cánh 1 Triệu Đô', thoi_luong: 111, do_tuoi: 'P', the_loais: [1, 5], quoc_gia: 'Nhật Bản', diem: 7.9,
      dao_dien: 'Chika Nagaoka', dien_vien: 'Minami Takayama, Wakana Yamazaki',
      mo_ta: 'Cuộc đối đầu kịch tính giữa Conan, Siêu trộm Kid và chàng kiếm sĩ tài ba Hattori Heiji tại Hakodate.',
      poster_url: '', trailer_url: 'https://www.youtube.com/embed/LEjhY15eCx0', ngay_khoi_chieu: '2026-12-15', trang_thai: 'SapChieu' },

    // ---------- Phim mới thêm: ĐANG CHIẾU ----------
    { ma_phim: 7, ten_phim: 'Nhà Bà Nữ', thoi_luong: 102, do_tuoi: 'T13', the_loais: [2, 8], quoc_gia: 'Việt Nam', diem: 7.8,
      dao_dien: 'Trấn Thành', dien_vien: 'Lê Giang, Uyển Ân, Trấn Thành',
      mo_ta: 'Một gia đình ba thế hệ cùng sống dưới một mái nhà với đủ chuyện dở khóc dở cười, để rồi mọi rạn nứt đều được hàn gắn bằng tình thân.',
      poster_url: '', trailer_url: 'https://www.youtube.com/embed/TcMBFSGVi1c', ngay_khoi_chieu: '2026-11-12', trang_thai: 'DangChieu' },
    { ma_phim: 8, ten_phim: 'Inside Out 2: Những Mảnh Ghép Cảm Xúc', thoi_luong: 96, do_tuoi: 'P', the_loais: [5, 8], quoc_gia: 'Mỹ', diem: 8.3,
      dao_dien: 'Kelsey Mann', dien_vien: 'Amy Poehler, Maya Hawke, Phyllis Smith',
      mo_ta: 'Riley bước vào tuổi thiếu niên và trung tâm điều khiển cảm xúc bất ngờ đón thêm những cảm xúc mới: Lo Âu, Ghen Tị, Ngượng Ngùng.',
      poster_url: '', trailer_url: 'https://www.youtube.com/embed/73_1biulkYk', ngay_khoi_chieu: '2026-11-08', trang_thai: 'DangChieu' },
    { ma_phim: 9, ten_phim: 'Dune: Hành Tinh Cát - Phần Hai', thoi_luong: 166, do_tuoi: 'T13', the_loais: [6, 1], quoc_gia: 'Mỹ', diem: 8.6,
      dao_dien: 'Denis Villeneuve', dien_vien: 'Timothée Chalamet, Zendaya, Rebecca Ferguson',
      mo_ta: 'Paul Atreides hợp lực cùng người Fremen trên hành tinh Arrakis để trả thù những kẻ đã hủy diệt gia tộc mình.',
      poster_url: '', trailer_url: 'https://www.youtube.com/embed/LEjhY15eCx0', ngay_khoi_chieu: '2026-11-05', trang_thai: 'DangChieu' },
    { ma_phim: 10, ten_phim: 'Oppenheimer', thoi_luong: 180, do_tuoi: 'T18', the_loais: [7], quoc_gia: 'Mỹ', diem: 8.7,
      dao_dien: 'Christopher Nolan', dien_vien: 'Cillian Murphy, Emily Blunt, Robert Downey Jr.',
      mo_ta: 'Chân dung nhà vật lý J. Robert Oppenheimer và cuộc chạy đua chế tạo bom nguyên tử cùng gánh nặng đạo đức theo suốt cuộc đời ông.',
      poster_url: '', trailer_url: 'https://www.youtube.com/embed/TcMBFSGVi1c', ngay_khoi_chieu: '2026-10-28', trang_thai: 'DangChieu' },
    { ma_phim: 11, ten_phim: 'Kung Fu Panda 4', thoi_luong: 94, do_tuoi: 'P', the_loais: [5, 2, 8], quoc_gia: 'Mỹ', diem: 7.4,
      dao_dien: 'Mike Mitchell', dien_vien: 'Jack Black, Awkwafina, Viola Davis',
      mo_ta: 'Po phải chọn người kế nhiệm danh hiệu Thần Long Đại Hiệp trong khi đối đầu với phù thủy Tắc Kè có khả năng biến hình.',
      poster_url: '', trailer_url: 'https://www.youtube.com/embed/73_1biulkYk', ngay_khoi_chieu: '2026-11-02', trang_thai: 'DangChieu' },
    { ma_phim: 13, ten_phim: 'Bố Già', thoi_luong: 128, do_tuoi: 'T13', the_loais: [8, 7, 2], quoc_gia: 'Việt Nam', diem: 8.0,
      dao_dien: 'Trấn Thành, Vũ Ngọc Đãng', dien_vien: 'Trấn Thành, Tuấn Trần, Ngân Chi, Lê Giang',
      mo_ta: 'Chuyện của một người cha lam lũ ở khu chung cư cũ và những va vấp, hiểu lầm giữa các thế hệ trong một gia đình nghèo.',
      poster_url: '', trailer_url: 'https://www.youtube.com/embed/LEjhY15eCx0', ngay_khoi_chieu: '2026-10-30', trang_thai: 'DangChieu' },
    { ma_phim: 14, ten_phim: 'Mắt Biếc', thoi_luong: 117, do_tuoi: 'T13', the_loais: [4, 7], quoc_gia: 'Việt Nam', diem: 7.9,
      dao_dien: 'Victor Vũ', dien_vien: 'Trần Nghĩa, Trúc Anh, Khả Ngân',
      mo_ta: 'Mối tình đơn phương day dứt của Ngạn dành cho Hà Lan, cô bạn thuở nhỏ có đôi mắt đẹp như làn nước mùa thu ở làng Đo Đo.',
      poster_url: '', trailer_url: 'https://www.youtube.com/embed/TcMBFSGVi1c', ngay_khoi_chieu: '2026-11-06', trang_thai: 'DangChieu' },
    { ma_phim: 15, ten_phim: 'Tiệc Trăng Máu', thoi_luong: 113, do_tuoi: 'T16', the_loais: [2, 7], quoc_gia: 'Việt Nam', diem: 8.2,
      dao_dien: 'Nguyễn Quang Dũng', dien_vien: 'Thái Hòa, Ngô Thanh Vân',
      mo_ta: 'Bữa tiệc họp mặt của nhóm bạn thân biến thành trò chơi để điện thoại giữa bàn, nơi mọi bí mật đều có nguy cơ bị phơi bày.',
      poster_url: '', trailer_url: 'https://www.youtube.com/embed/73_1biulkYk', ngay_khoi_chieu: '2026-10-25', trang_thai: 'DangChieu' },
    { ma_phim: 16, ten_phim: 'Top Gun: Maverick', thoi_luong: 130, do_tuoi: 'T13', the_loais: [1], quoc_gia: 'Mỹ', diem: 8.5,
      dao_dien: 'Joseph Kosinski', dien_vien: 'Tom Cruise, Miles Teller, Jennifer Connelly',
      mo_ta: 'Sau hơn ba thập kỷ phục vụ, phi công huyền thoại Maverick trở lại huấn luyện thế hệ phi công ưu tú cho một nhiệm vụ gần như bất khả thi.',
      poster_url: '', trailer_url: 'https://www.youtube.com/embed/LEjhY15eCx0', ngay_khoi_chieu: '2026-10-20', trang_thai: 'DangChieu' },
    { ma_phim: 17, ten_phim: 'Barbie', thoi_luong: 114, do_tuoi: 'T13', the_loais: [2, 8], quoc_gia: 'Mỹ', diem: 7.5,
      dao_dien: 'Greta Gerwig', dien_vien: 'Margot Robbie, Ryan Gosling, America Ferrera',
      mo_ta: 'Barbie rời Barbieland màu hồng để bước vào thế giới thực và khám phá ý nghĩa của việc làm một con người đúng nghĩa.',
      poster_url: '', trailer_url: 'https://www.youtube.com/embed/TcMBFSGVi1c', ngay_khoi_chieu: '2026-10-22', trang_thai: 'DangChieu' },
    { ma_phim: 18, ten_phim: 'Smile: Nụ Cười Ma Quái', thoi_luong: 115, do_tuoi: 'T18', the_loais: [3], quoc_gia: 'Mỹ', diem: 7.1,
      dao_dien: 'Parker Finn', dien_vien: 'Sosie Bacon',
      mo_ta: 'Sau khi chứng kiến một bệnh nhân tự sát với nụ cười rợn người, bác sĩ tâm lý Rose bị một thực thể bí ẩn bám theo.',
      poster_url: '', trailer_url: 'https://www.youtube.com/embed/73_1biulkYk', ngay_khoi_chieu: '2026-11-14', trang_thai: 'DangChieu' },
    { ma_phim: 20, ten_phim: 'Interstellar: Hố Đen Tử Thần', thoi_luong: 169, do_tuoi: 'T13', the_loais: [6, 7], quoc_gia: 'Mỹ', diem: 9.0,
      dao_dien: 'Christopher Nolan', dien_vien: 'Matthew McConaughey, Anne Hathaway',
      mo_ta: 'Khi Trái Đất cạn kiệt tài nguyên, một nhóm nhà thám hiểm băng qua hố sâu vũ trụ để tìm ngôi nhà mới cho nhân loại.',
      poster_url: '', trailer_url: 'https://www.youtube.com/embed/LEjhY15eCx0', ngay_khoi_chieu: '2026-10-15', trang_thai: 'DangChieu' },
    { ma_phim: 21, ten_phim: 'La La Land', thoi_luong: 128, do_tuoi: 'T13', the_loais: [4, 7], quoc_gia: 'Mỹ', diem: 8.3,
      dao_dien: 'Damien Chazelle', dien_vien: 'Ryan Gosling, Emma Stone',
      mo_ta: 'Chuyện tình của một nghệ sĩ jazz và một cô diễn viên trẻ giữa Los Angeles, nơi giấc mơ và tình yêu luôn giằng co nhau.',
      poster_url: '', trailer_url: 'https://www.youtube.com/embed/TcMBFSGVi1c', ngay_khoi_chieu: '2026-11-13', trang_thai: 'DangChieu' },
    { ma_phim: 22, ten_phim: 'Coco: Hội Ngộ Diệu Kỳ', thoi_luong: 105, do_tuoi: 'P', the_loais: [5, 8], quoc_gia: 'Mỹ', diem: 8.9,
      dao_dien: 'Lee Unkrich', dien_vien: 'Anthony Gonzalez, Gael García Bernal',
      mo_ta: 'Cậu bé Miguel mê âm nhạc lạc vào Vùng đất của người đã khuất và khám phá bí mật đằng sau lời nguyền âm nhạc của gia đình.',
      poster_url: '', trailer_url: 'https://www.youtube.com/embed/73_1biulkYk', ngay_khoi_chieu: '2026-11-16', trang_thai: 'DangChieu' },
    { ma_phim: 23, ten_phim: 'Parasite: Ký Sinh Trùng', thoi_luong: 132, do_tuoi: 'T18', the_loais: [7, 2], quoc_gia: 'Hàn Quốc', diem: 8.9,
      dao_dien: 'Bong Joon-ho', dien_vien: 'Song Kang-ho, Choi Woo-shik',
      mo_ta: 'Gia đình nghèo khó dần len lỏi vào cuộc sống của một gia đình giàu có, kéo theo chuỗi sự kiện bất ngờ và đen tối.',
      poster_url: '', trailer_url: 'https://www.youtube.com/embed/LEjhY15eCx0', ngay_khoi_chieu: '2026-10-18', trang_thai: 'DangChieu' },
    { ma_phim: 24, ten_phim: 'Your Name: Tên Cậu Là Gì?', thoi_luong: 106, do_tuoi: 'P', the_loais: [4, 5], quoc_gia: 'Nhật Bản', diem: 8.8,
      dao_dien: 'Makoto Shinkai', dien_vien: 'Ryunosuke Kamiki, Mone Kamishiraishi',
      mo_ta: 'Hai người xa lạ bỗng hoán đổi cơ thể cho nhau và dần tìm cách gặp mặt, vượt qua khoảng cách của không gian và thời gian.',
      poster_url: '', trailer_url: 'https://www.youtube.com/embed/TcMBFSGVi1c', ngay_khoi_chieu: '2026-11-11', trang_thai: 'DangChieu' },

    // ---------- Phim mới thêm: SẮP CHIẾU ----------
    { ma_phim: 12, ten_phim: 'Godzilla x Kong: Đế Chế Mới', thoi_luong: 115, do_tuoi: 'T13', the_loais: [1, 6], quoc_gia: 'Mỹ', diem: 7.2,
      dao_dien: 'Adam Wingard', dien_vien: 'Rebecca Hall, Brian Tyree Henry, Dan Stevens',
      mo_ta: 'Hai quái vật huyền thoại buộc phải liên minh để chống lại một mối đe dọa khổng lồ ẩn sâu trong lòng Trái Đất.',
      poster_url: '', trailer_url: 'https://www.youtube.com/embed/73_1biulkYk', ngay_khoi_chieu: '2026-11-28', trang_thai: 'SapChieu' },
    { ma_phim: 19, ten_phim: 'A Quiet Place: Ngày Một', thoi_luong: 100, do_tuoi: 'T16', the_loais: [3, 6], quoc_gia: 'Mỹ', diem: 7.3,
      dao_dien: 'Michael Sarnoski', dien_vien: 'Lupita Nyong\'o, Joseph Quinn',
      mo_ta: 'Cuộc xâm lăng của những sinh vật săn mồi bằng âm thanh nhìn từ ngày đầu tiên giữa lòng thành phố New York đông đúc.',
      poster_url: '', trailer_url: 'https://www.youtube.com/embed/LEjhY15eCx0', ngay_khoi_chieu: '2026-12-05', trang_thai: 'SapChieu' },
    { ma_phim: 25, ten_phim: 'John Wick 4', thoi_luong: 169, do_tuoi: 'T18', the_loais: [1], quoc_gia: 'Mỹ', diem: 8.0,
      dao_dien: 'Chad Stahelski', dien_vien: 'Keanu Reeves, Donnie Yen',
      mo_ta: 'John Wick tìm đường đánh bại Hội Đồng Tối Cao, nhưng trước đó anh phải đối đầu với kẻ thù mới trên khắp thế giới.',
      poster_url: '', trailer_url: 'https://www.youtube.com/embed/TcMBFSGVi1c', ngay_khoi_chieu: '2026-12-08', trang_thai: 'SapChieu' },
    { ma_phim: 26, ten_phim: 'Mission: Impossible - Dead Reckoning', thoi_luong: 163, do_tuoi: 'T13', the_loais: [1], quoc_gia: 'Mỹ', diem: 7.9,
      dao_dien: 'Christopher McQuarrie', dien_vien: 'Tom Cruise, Hayley Atwell',
      mo_ta: 'Ethan Hunt và đồng đội truy tìm một loại vũ khí mới đáng sợ trước khi nó rơi vào tay kẻ xấu.',
      poster_url: '', trailer_url: 'https://www.youtube.com/embed/73_1biulkYk', ngay_khoi_chieu: '2026-12-12', trang_thai: 'SapChieu' },
    { ma_phim: 27, ten_phim: 'Talk to Me: Cuộc Gọi Từ Cõi Âm', thoi_luong: 95, do_tuoi: 'T18', the_loais: [3], quoc_gia: 'Úc', diem: 7.4,
      dao_dien: 'Danny Philippou, Michael Philippou', dien_vien: 'Sophie Wilde',
      mo_ta: 'Một nhóm bạn trẻ tìm thấy thú vui mới khi chạm vào bàn tay bí ẩn có thể triệu hồi linh hồn, cho đến khi trò chơi vượt khỏi tầm kiểm soát.',
      poster_url: '', trailer_url: 'https://www.youtube.com/embed/LEjhY15eCx0', ngay_khoi_chieu: '2026-12-19', trang_thai: 'SapChieu' },
    { ma_phim: 28, ten_phim: 'Spider-Man: Across the Spider-Verse', thoi_luong: 140, do_tuoi: 'P', the_loais: [5, 1], quoc_gia: 'Mỹ', diem: 8.6,
      dao_dien: 'Joaquim Dos Santos', dien_vien: 'Shameik Moore, Hailee Steinfeld',
      mo_ta: 'Miles Morales du hành qua đa vũ trụ, gặp gỡ đội Spider-People và phải đối mặt với lựa chọn khó khăn về vai trò người hùng.',
      poster_url: '', trailer_url: 'https://www.youtube.com/embed/TcMBFSGVi1c', ngay_khoi_chieu: '2026-12-22', trang_thai: 'SapChieu' }
  ],

  // 8. Phòng chiếu
  phong_chieus: [
    { ma_phong: 1, ten_phong: 'Phòng 01', ma_rap: 1, so_hang: 5, so_ghe_moi_hang: 8, trang_thai: 'HoatDong' },
    { ma_phong: 2, ten_phong: 'Phòng 02', ma_rap: 1, so_hang: 5, so_ghe_moi_hang: 8, trang_thai: 'HoatDong' },
    { ma_phong: 3, ten_phong: 'Phòng 03', ma_rap: 1, so_hang: 5, so_ghe_moi_hang: 8, trang_thai: 'HoatDong' },
    { ma_phong: 4, ten_phong: 'Phòng 04', ma_rap: 1, so_hang: 5, so_ghe_moi_hang: 8, trang_thai: 'HoatDong' },
    { ma_phong: 5, ten_phong: 'Phòng 05', ma_rap: 1, so_hang: 5, so_ghe_moi_hang: 8, trang_thai: 'HoatDong' },
    { ma_phong: 6, ten_phong: 'Phòng 06', ma_rap: 1, so_hang: 5, so_ghe_moi_hang: 8, trang_thai: 'HoatDong' },
    { ma_phong: 7, ten_phong: 'Phòng 07', ma_rap: 1, so_hang: 5, so_ghe_moi_hang: 8, trang_thai: 'HoatDong' }
  ],

  // 9. Suất chiếu
  suat_chieus: [
    { ma_suat: 1, ma_phim: 1, ten_phim: 'Đất Rừng Phương Nam', ma_phong: 1, ten_phong: 'Phòng 01', ngay_chieu: SEED_TODAY_STR, gio_bat_dau: '09:30', gio_ket_thuc: '11:20', bang_gia: 'Bảng giá chuẩn 2026', trang_thai: 'DangChieu' },
    { ma_suat: 2, ma_phim: 1, ten_phim: 'Đất Rừng Phương Nam', ma_phong: 1, ten_phong: 'Phòng 01', ngay_chieu: SEED_TOMORROW_STR, gio_bat_dau: '13:15', gio_ket_thuc: '15:05', bang_gia: 'Bảng giá chuẩn 2026', trang_thai: 'SapChieu' },
    { ma_suat: 3, ma_phim: 1, ten_phim: 'Đất Rừng Phương Nam', ma_phong: 2, ten_phong: 'Phòng 02', ngay_chieu: SEED_TOMORROW_STR, gio_bat_dau: '16:45', gio_ket_thuc: '18:35', bang_gia: 'Bảng giá chuẩn 2026', trang_thai: 'SapChieu' },
    { ma_suat: 4, ma_phim: 1, ten_phim: 'Đất Rừng Phương Nam', ma_phong: 3, ten_phong: 'Phòng 03', ngay_chieu: SEED_TOMORROW_STR, gio_bat_dau: '20:00', gio_ket_thuc: '21:50', bang_gia: 'Suất Cuối Tuần Bom Tấn', trang_thai: 'SapChieu' },
    { ma_suat: 5, ma_phim: 2, ten_phim: 'Mai', ma_phong: 2, ten_phong: 'Phòng 02', ngay_chieu: SEED_TOMORROW_STR, gio_bat_dau: '10:00', gio_ket_thuc: '12:11', bang_gia: 'Bảng giá chuẩn 2026', trang_thai: 'DangChieu' },
    { ma_suat: 6, ma_phim: 2, ten_phim: 'Mai', ma_phong: 2, ten_phong: 'Phòng 02', ngay_chieu: SEED_TOMORROW_STR, gio_bat_dau: '14:30', gio_ket_thuc: '16:41', bang_gia: 'Bảng giá chuẩn 2026', trang_thai: 'SapChieu' },
    { ma_suat: 7, ma_phim: 3, ten_phim: 'Lật Mặt 7: Một Điều Ước', ma_phong: 3, ten_phong: 'Phòng 03', ngay_chieu: SEED_TOMORROW_STR, gio_bat_dau: '10:30', gio_ket_thuc: '12:48', bang_gia: 'Bảng giá chuẩn 2026', trang_thai: 'DangChieu' },
    { ma_suat: 8, ma_phim: 3, ten_phim: 'Lật Mặt 7: Một Điều Ước', ma_phong: 1, ten_phong: 'Phòng 01', ngay_chieu: SEED_TOMORROW_STR, gio_bat_dau: '15:30', gio_ket_thuc: '17:48', bang_gia: 'Bảng giá chuẩn 2026', trang_thai: 'SapChieu' }
  ],

  // 10. Ghế đã bán cho các suất chiếu
  ghe_da_ban: {
    1: ['B4', 'C5'],
    2: ['A1', 'A2'],
    5: ['D4', 'D5']
  },

  // 11. Ghế bảo trì/khóa của từng phòng: roomId => ['A5', ...]
  ghe_bao_tri: {
    1: [],
    2: ['B8'],
    3: [],
    4: [],
    5: [],
    6: [],
    7: []
  },

  // 12. Đơn đặt vé ban đầu
  don_dat_ves: [
    {
      ma_don: 'TDMU-341170',
      ma_suat: 1,
      ten_phim: 'Đất Rừng Phương Nam',
      suat_chieu: `09:30 - ${SEED_TODAY_STR}`,
      ngay_chieu: SEED_TODAY_STR,
      gio_bat_dau: '09:30',
      phong: 'Phòng 01',
      ghe: ['E8', 'B8'],
      combos: ['Combo 1 Bắp + 1 Nước (x1)', 'Combo 2 Bắp + 2 Nước (x1)'],
      tong_tien: 300000,
      trang_thai: 'Đã thanh toán',
      kenh_ban: 'Online',
      email_khach: 'khachhang@tdmu.edu.vn',
      ma_khach: 1,
      ngay_tao: `${SEED_TODAY_STR} 08:00:00`,
      ma_qr: 'TDMU_341170_E8_B8',
      da_soat: false
    },
    {
      ma_don: 'TDMU-589857',
      ma_suat: 1,
      ten_phim: 'Đất Rừng Phương Nam',
      suat_chieu: `09:30 - ${SEED_TODAY_STR}`,
      ngay_chieu: SEED_TODAY_STR,
      gio_bat_dau: '09:30',
      phong: 'Phòng 01',
      ghe: ['D3', 'B3'],
      combos: [],
      tong_tien: 150000,
      trang_thai: 'Đã thanh toán',
      kenh_ban: 'Tại quầy',
      email_khach: '',
      ma_khach: null,
      ngay_tao: `${SEED_TODAY_STR} 08:05:00`,
      ma_qr: 'TDMU_589857_D3_B3',
      da_soat: false
    }
  ]
};

// ============================================================
// TỰ ĐỘNG TẠO SUẤT CHIẾU CHO CÁC PHIM ĐANG CHIẾU MỚI THÊM (không trùng lịch phòng)
// ============================================================
(function seedAutoShowtimes() {
  const toMin = t => parseInt(t.slice(0, 2), 10) * 60 + parseInt(t.slice(3), 10);
  const toHHMM = m => String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
  const suats = SEED_DATA_V3.suat_chieus;
  const rooms = SEED_DATA_V3.phong_chieus;
  const starts = [];
  for (let m = 8 * 60 + 30; m <= 22 * 60; m += 30) starts.push(toHHMM(m)); // mỗi 30 phút từ 08:30 đến 22:00
  let nextId = Math.max.apply(null, suats.map(s => s.ma_suat)) + 1;

  const newMovies = SEED_DATA_V3.phims.filter(p => p.trang_thai === 'DangChieu' && p.ma_phim >= 7);
  const roomLoad = r => suats.filter(s => s.ma_phong === r.ma_phong)
    .reduce((sum, s) => sum + toMin(s.gio_ket_thuc) - toMin(s.gio_bat_dau), 0);

  // Xếp theo 2 lượt: lượt 1 mỗi phim 1 suất, lượt 2 thêm suất thứ hai (cách suất đầu >= 3 giờ)
  [1, 2].forEach(pass => {
    newMovies.forEach(p => {
      const mine = suats.filter(s => s.ma_phim === p.ma_phim).map(s => toMin(s.gio_bat_dau));
      const sortedRooms = rooms.slice().sort((x, y) => roomLoad(x) - roomLoad(y));
      for (const r of sortedRooms) {
        for (const st of starts) {
          const start = toMin(st), end = start + p.thoi_luong;
          if (end > 23 * 60 + 59) break;
          if (mine.some(u => Math.abs(u - start) < 180)) continue;
          const busy = suats.some(s => s.ma_phong === r.ma_phong && s.ngay_chieu === SEED_TOMORROW_STR &&
            start < toMin(s.gio_ket_thuc) && end > toMin(s.gio_bat_dau));
          if (busy) continue;
          suats.push({
            ma_suat: nextId++, ma_phim: p.ma_phim, ten_phim: p.ten_phim,
            ma_phong: r.ma_phong, ten_phong: r.ten_phong, ngay_chieu: SEED_TOMORROW_STR,
            gio_bat_dau: toHHMM(start), gio_ket_thuc: toHHMM(end),
            bang_gia: 'Bảng giá chuẩn 2026', trang_thai: 'SapChieu'
          });
          return;
        }
      }
    });
  });
  suats.sort((a, b) => a.ma_suat - b.ma_suat);
})();

// ============================================================
// POSTER TỰ VẼ (SVG) - dùng khi phim chưa có poster_url, không phụ thuộc ảnh ngoài
// ============================================================
const POSTER_THEMES = {
  1: { a: '#3b0764', b: '#ea580c', c: '#fde68a' },  // Hành động
  2: { a: '#9d174d', b: '#f59e0b', c: '#fff7ed' },  // Hài hước
  3: { a: '#020617', b: '#7f1d1d', c: '#fecaca' },  // Kinh dị
  4: { a: '#4c1d95', b: '#db2777', c: '#fbcfe8' },  // Tình cảm
  5: { a: '#0369a1', b: '#16a34a', c: '#ecfccb' },  // Hoạt hình
  6: { a: '#0f172a', b: '#0891b2', c: '#a5f3fc' },  // Khoa học viễn tưởng
  7: { a: '#042f2e', b: '#475569', c: '#99f6e4' },  // Tâm lý
  8: { a: '#7c2d12', b: '#f59e0b', c: '#fef3c7' }   // Gia đình
};

function getGenreTheme(m) {
  const g = (m && m.the_loais && m.the_loais[0]) || 1;
  return POSTER_THEMES[g] || POSTER_THEMES[1];
}

const _posterCache = {};
function getPosterUrl(m) {
  if (!m) return '';
  if (m.poster_url) return m.poster_url;
  const key = m.ma_phim + '|' + m.ten_phim;
  if (_posterCache[key]) return _posterCache[key];

  const esc = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const t = getGenreTheme(m);
  const g = (m.the_loais && m.the_loais[0]) || 1;
  let seed = (m.ma_phim || 1) * 9301 + 49297;
  const rnd = () => { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; };
  const hue = Math.round((rnd() - 0.5) * 50);
  const angle = Math.round(rnd() * 70 + 20);

  let decor = '';
  if (g === 6) {            // viễn tưởng: hành tinh + vành đai + sao
    const cx = 200 + rnd() * 200, cy = 220 + rnd() * 120;
    decor += `<circle cx="${cx}" cy="${cy}" r="150" fill="url(#glow)"/>`;
    decor += `<ellipse cx="${cx}" cy="${cy}" rx="250" ry="48" fill="none" stroke="${t.c}" stroke-opacity=".55" stroke-width="5" transform="rotate(-20 ${cx} ${cy})"/>`;
    for (let i = 0; i < 40; i++) decor += `<circle cx="${rnd() * 600}" cy="${rnd() * 560}" r="${rnd() * 2 + .6}" fill="#fff" opacity="${.3 + rnd() * .6}"/>`;
  } else if (g === 3) {     // kinh dị: trăng + sương mù
    decor += `<circle cx="${380 + rnd() * 80}" cy="${200 + rnd() * 60}" r="105" fill="${t.c}" opacity=".9"/>`;
    decor += `<circle cx="${420 + rnd() * 40}" cy="${180 + rnd() * 40}" r="95" fill="${t.a}" opacity=".35"/>`;
    for (let i = 0; i < 5; i++) decor += `<ellipse cx="${rnd() * 600}" cy="${420 + i * 70}" rx="${220 + rnd() * 120}" ry="34" fill="#fff" opacity=".06"/>`;
  } else if (g === 1) {     // hành động: các vệt chém chéo
    for (let i = 0; i < 4; i++) {
      const x = -100 + i * 170 + rnd() * 60;
      decor += `<polygon points="${x},900 ${x + 70},900 ${x + 330},0 ${x + 260},0" fill="${i % 2 ? t.c : t.b}" opacity="${.12 + rnd() * .14}"/>`;
    }
    decor += `<circle cx="${300 + rnd() * 100}" cy="260" r="130" fill="url(#glow)"/>`;
  } else if (g === 4) {     // tình cảm: bokeh + 2 vòng tròn giao nhau
    decor += `<circle cx="240" cy="300" r="150" fill="${t.c}" opacity=".16"/><circle cx="370" cy="300" r="150" fill="${t.b}" opacity=".28"/>`;
    for (let i = 0; i < 18; i++) decor += `<circle cx="${rnd() * 600}" cy="${rnd() * 600}" r="${6 + rnd() * 22}" fill="#fff" opacity="${.05 + rnd() * .12}"/>`;
  } else if (g === 5) {     // hoạt hình: bong bóng
    decor += `<circle cx="${380 + rnd() * 60}" cy="230" r="120" fill="${t.c}" opacity=".4"/>`;
    for (let i = 0; i < 16; i++) decor += `<circle cx="${rnd() * 600}" cy="${rnd() * 640}" r="${10 + rnd() * 46}" fill="${rnd() > .5 ? '#fff' : t.c}" opacity="${.12 + rnd() * .18}"/>`;
  } else if (g === 2) {     // hài hước: tia nắng
    let rays = '';
    for (let i = 0; i < 18; i++) {
      const a1 = i * 20, a2 = a1 + 10;
      const p = d => [300 + 800 * Math.cos(d * Math.PI / 180), 250 + 800 * Math.sin(d * Math.PI / 180)];
      const [x1, y1] = p(a1), [x2, y2] = p(a2);
      rays += `<polygon points="300,250 ${x1},${y1} ${x2},${y2}" fill="${t.c}" opacity=".13"/>`;
    }
    decor += rays + `<circle cx="300" cy="250" r="95" fill="${t.c}" opacity=".75"/>`;
  } else if (g === 8) {     // gia đình: mặt trời + đồi
    decor += `<circle cx="${380 + rnd() * 80}" cy="220" r="100" fill="${t.c}" opacity=".85"/>`;
    decor += `<path d="M0 560 Q150 440 320 540 T600 500 L600 900 L0 900Z" fill="${t.a}" opacity=".55"/>`;
    decor += `<path d="M0 640 Q200 540 380 630 T600 600 L600 900 L0 900Z" fill="#000" opacity=".25"/>`;
  } else {                  // tâm lý: vòng tròn đồng tâm + sọc đứng
    for (let i = 1; i <= 6; i++) decor += `<circle cx="${300 + rnd() * 80}" cy="270" r="${i * 48}" fill="none" stroke="${t.c}" stroke-opacity="${.5 - i * .06}" stroke-width="2"/>`;
    for (let i = 0; i < 10; i++) decor += `<rect x="${i * 62}" y="0" width="2" height="620" fill="#fff" opacity=".05"/>`;
  }

  // Chia tiêu đề: phần chính (to) + phụ đề sau dấu ":" hoặc " - " (nhỏ)
  const parts = m.ten_phim.split(/\s*[:：]\s*|\s+-\s+/);
  const main = parts.shift();
  const sub = parts.join(' · ');
  const wrap = (text, max) => {
    const words = text.split(' '); const lines = []; let cur = '';
    words.forEach(w => {
      if ((cur + ' ' + w).trim().length > max && cur) { lines.push(cur); cur = w; } else { cur = (cur + ' ' + w).trim(); }
    });
    if (cur) lines.push(cur);
    return lines;
  };
  let size = 62, mainLines = wrap(main, 11);
  if (mainLines.length > 3) { size = 50; mainLines = wrap(main, 14); }
  if (mainLines.length > 4) mainLines = mainLines.slice(0, 4);
  const subLines = sub ? wrap(sub, 26).slice(0, 3) : [];
  const total = mainLines.length * (size + 8) + subLines.length * 36;
  let y = 800 - total + size;
  let text = '';
  mainLines.forEach(l => { text += `<text x="48" y="${y}" font-size="${size}" font-weight="900" fill="#fff" font-family="Segoe UI, Arial, sans-serif" style="letter-spacing:-1px">${esc(l.toUpperCase())}</text>`; y += size + 8; });
  y -= 14;
  subLines.forEach(l => { text += `<text x="50" y="${y + 30}" font-size="26" font-weight="600" fill="${t.c}" font-family="Segoe UI, Arial, sans-serif">${esc(l)}</text>`; y += 36; });

  const svg =
`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 900">
<defs>
<linearGradient id="g" gradientTransform="rotate(${angle} .5 .5)"><stop offset="0" stop-color="${t.a}"/><stop offset="1" stop-color="${t.b}"/></linearGradient>
<linearGradient id="f" x1="0" y1="0" x2="0" y2="1"><stop offset=".38" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".88"/></linearGradient>
<radialGradient id="glow"><stop offset="0" stop-color="${t.c}" stop-opacity=".95"/><stop offset=".55" stop-color="${t.b}" stop-opacity=".45"/><stop offset="1" stop-color="${t.b}" stop-opacity="0"/></radialGradient>
<filter id="h"><feColorMatrix type="hueRotate" values="${hue}"/></filter>
<filter id="n"><feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="2" seed="${m.ma_phim}"/><feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 .9 -.35"/></filter>
</defs>
<g filter="url(#h)"><rect width="600" height="900" fill="url(#g)"/>${decor}</g>
<rect width="600" height="900" fill="url(#f)"/>
<rect width="600" height="900" filter="url(#n)" opacity=".16"/>
<text x="50" y="148" font-size="17" font-weight="700" fill="#fff" opacity=".75" font-family="Segoe UI, Arial, sans-serif" style="letter-spacing:6px">TDMU CINEMA</text>
<rect x="48" y="164" width="46" height="4" rx="2" fill="${t.c}"/>
${text}
</svg>`;
  return (_posterCache[key] = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg).replace(/'/g, '%27').replace(/\(/g, '%28').replace(/\)/g, '%29'));
}

function getFallbackPosterById(id) {
  const m = (DataStore.get('phims') || []).find(x => x.ma_phim === id);
  return m ? getPosterUrl(Object.assign({}, m, { poster_url: '' })) : '';
}

function getGenreNames(m) {
  const all = DataStore.get('the_loais') || [];
  return ((m && m.the_loais) || []).map(id => (all.find(g => g.ma_the_loai === id) || {}).ten).filter(Boolean);
}

// ============================================================
// LỚP QUẢN TRỊ DỮ LIỆU DATA_STORE (ĐỒNG BỘ SQL SERVER QUA API)
// ============================================================
function detectApiBase() {
  try {
    if (typeof window === 'undefined' || !window.location) return '';
    const params = new URLSearchParams(window.location.search || '');
    const paramApi = params.get('api');
    if (paramApi) {
      if (paramApi === 'off') {
        localStorage.removeItem('TDMU_API_BASE');
        return '';
      }
      const clean = paramApi.replace(/\/+$/, '');
      localStorage.setItem('TDMU_API_BASE', clean);
      return clean;
    }
    const saved = localStorage.getItem('TDMU_API_BASE');
    if (saved) return saved.replace(/\/+$/, '');
    const proto = window.location.protocol || '';
    const host = window.location.hostname || '';
    if ((proto === 'http:' || proto === 'https:') && !host.endsWith('github.io')) {
      return window.location.origin;
    }
  } catch (e) {}
  return '';
}

const DataStore = {
  _apiBase: detectApiBase(),
  _syncVersion: 0,
  _isApplyingRemote: false,
  _pollTimer: null,
  _serverOnline: false,

  hasApi() {
    return Boolean(this._apiBase && typeof fetch === 'function');
  },

  getApiBase() {
    return this._apiBase;
  },

  setApiBase(url) {
    if (url) {
      const clean = String(url).trim().replace(/\/+$/, '');
      localStorage.setItem('TDMU_API_BASE', clean);
      this._apiBase = clean;
    } else {
      localStorage.removeItem('TDMU_API_BASE');
      this._apiBase = '';
    }
  },

  get(table) {
    const raw = localStorage.getItem('TDMU_DB_' + table);
    if (!raw) {
      if (SEED_DATA_V3[table]) {
        localStorage.setItem('TDMU_DB_' + table, JSON.stringify(SEED_DATA_V3[table]));
        return SEED_DATA_V3[table];
      }
      return [];
    }
    try {
      return JSON.parse(raw);
    } catch (e) {
      return SEED_DATA_V3[table] || [];
    }
  },

  set(table, data, skipRemote = false) {
    localStorage.setItem('TDMU_DB_' + table, JSON.stringify(data));
    if (!skipRemote && !this._isApplyingRemote && this.hasApi() && table !== 'ghe_dang_giu') {
      this.pushTableToServer(table, data);
    }
  },

  async pushTableToServer(table, data) {
    if (!this.hasApi()) return null;
    try {
      const res = await fetch(`${this._apiBase}/api/table/${encodeURIComponent(table)}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ data })
      });
      const json = await res.json();
      if (json && json.version) {
        this._syncVersion = Math.max(this._syncVersion, Number(json.version) || 0);
      }
      return json;
    } catch (e) {
      return null;
    }
  },

  async syncFromServer(force = false) {
    if (!this.hasApi()) return false;
    try {
      const qs = (!force && this._syncVersion) ? `?since=${this._syncVersion}` : '';
      const res = await fetch(`${this._apiBase}/api/state${qs}`, { cache: 'no-store' });
      if (!res.ok) return false;
      const json = await res.json();
      if (!json || !json.ok) return false;
      this._serverOnline = true;
      if (!json.changed) return false;

      this._isApplyingRemote = true;
      try {
        const tables = json.tables || {};
        Object.keys(tables).forEach(tbl => {
          localStorage.setItem('TDMU_DB_' + tbl, JSON.stringify(tables[tbl]));
        });
        this._syncVersion = Number(json.version) || this._syncVersion;

        // Cập nhật currentUser theo dữ liệu mới nhất từ SQL Server
        const curUser = this.getCurrentUser();
        if (curUser && Array.isArray(tables.tai_khoans)) {
          const fresh = tables.tai_khoans.find(a =>
            Number(a.ma_tk) === Number(curUser.ma_tk) ||
            (a.email && curUser.email && a.email.toLowerCase() === curUser.email.toLowerCase())
          );
          if (fresh) {
            this.setCurrentUser(fresh);
          }
        }
      } finally {
        this._isApplyingRemote = false;
      }

      if (typeof window !== 'undefined' && typeof window.dispatchEvent === 'function' && typeof CustomEvent === 'function') {
        window.dispatchEvent(new CustomEvent('tdmu:db-synced', { detail: { version: this._syncVersion, tables: json.tables } }));
      }
      return true;
    } catch (e) {
      return false;
    }
  },

  startPolling() {
    if (!this.hasApi() || this._pollTimer) return;
    this.syncFromServer(true);
    this._pollTimer = setInterval(() => {
      if (typeof document !== 'undefined' && document.hidden) return;
      this.syncFromServer(false);
    }, 2500);
  },

  async registerAtomic(payload) {
    if (!this.hasApi()) return null;
    try {
      const res = await fetch(`${this._apiBase}/api/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const json = await res.json();
      if (json && json.ok) {
        await this.syncFromServer(true);
      }
      return json;
    } catch (e) {
      return null;
    }
  },

  async createOrderAtomic(payload) {
    if (!this.hasApi()) return null;
    try {
      const res = await fetch(`${this._apiBase}/api/orders/create`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const json = await res.json();
      if (json && json.ok) {
        await this.syncFromServer(true);
      }
      return json;
    } catch (e) {
      return null;
    }
  },

  async cancelOrderAtomic(payload) {
    if (!this.hasApi()) return null;
    try {
      const res = await fetch(`${this._apiBase}/api/orders/cancel`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const json = await res.json();
      if (json && json.ok) {
        await this.syncFromServer(true);
      }
      return json;
    } catch (e) {
      return null;
    }
  },

  getCurrentUser() {
    const raw = localStorage.getItem('TDMU_currentUser');
    if (raw) {
      try { return JSON.parse(raw); } catch (e) {}
    }
    return null; // Chưa đăng nhập
  },

  setCurrentUser(user) {
    if (user) {
      localStorage.setItem('TDMU_currentUser', JSON.stringify(user));
    } else {
      localStorage.removeItem('TDMU_currentUser');
    }
  },

  logout() {
    this.setCurrentUser(null);
    window.location.href = 'index.html';
  },

  init() {
    // ---- CẬP NHẬT VERSION ----
    const storedVersion = localStorage.getItem('TDMU_DB_META_version');
    if (storedVersion === 'TDMU_DB_VERSION_6') {
      // Nâng cấp nhẹ từ V6 lên V7: cập nhật ngày suất chiếu mẫu sang hôm nay/ngày mai, giữ nguyên dữ liệu người dùng đã tạo
      try {
        const suats = JSON.parse(localStorage.getItem('TDMU_DB_suat_chieus') || 'null');
        if (Array.isArray(suats)) {
          suats.forEach(s => {
            if (s.ngay_chieu === '2026-11-19') {
              s.ngay_chieu = Number(s.ma_suat) === 1 ? SEED_TODAY_STR : SEED_TOMORROW_STR;
            }
          });
          localStorage.setItem('TDMU_DB_suat_chieus', JSON.stringify(suats));
        }
        const vouchers = JSON.parse(localStorage.getItem('TDMU_DB_khuyen_mais') || 'null');
        if (Array.isArray(vouchers)) {
          vouchers.forEach(v => {
            if (v.ma_code && v.ma_code.toUpperCase() === 'SVTDMU10') v.vo_han = true;
          });
          localStorage.setItem('TDMU_DB_khuyen_mais', JSON.stringify(vouchers));
        }
      } catch (e) {}
      localStorage.setItem('TDMU_DB_META_version', DB_VERSION);
    } else if (storedVersion !== DB_VERSION) {
      console.log('[DB] Nâng version: ' + storedVersion + ' → ' + DB_VERSION + '. Reset toàn bộ dữ liệu...');
      // Xóa tất cả key liên quan đến TDMU_DB (giữ currentUser để không bị đăng xuất)
      const keysToRemove = [];
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key && key.startsWith('TDMU_DB_')) keysToRemove.push(key);
      }
      keysToRemove.forEach(k => localStorage.removeItem(k));
      localStorage.setItem('TDMU_DB_META_version', DB_VERSION);
    }
    // Nạp seed data cho các bảng chưa tồn tại
    Object.keys(SEED_DATA_V3).forEach(tbl => {
      if (!localStorage.getItem('TDMU_DB_' + tbl)) {
        this.set(tbl, SEED_DATA_V3[tbl]);
      }
    });

    // Đảm bảo luôn tồn tại tài khoản Admin mặc định (phòng trường hợp bị xóa trước đó)
    try {
      const accounts = this.get('tai_khoans') || [];
      const hasDefaultAdmin = accounts.some(a => a.email && a.email.toLowerCase() === 'admin@tdmu.edu.vn');
      if (!hasDefaultAdmin) {
        const nextId = accounts.length > 0 ? Math.max(...accounts.map(a => Number(a.ma_tk) || 0)) + 1 : 4;
        accounts.push({
          ma_tk: nextId,
          email: 'admin@tdmu.edu.vn',
          sdt: '0901000001',
          mat_khau: '123456',
          vai_tro: 'QuanLy',
          trang_thai: 'HoatDong',
          ho_ten: 'Trần Ngọc Vĩnh Phong',
          chuc_vu: 'Quản lý rạp',
          ma_nv_code: 'QL001'
        });
        localStorage.setItem('TDMU_DB_tai_khoans', JSON.stringify(accounts));
      }
    } catch (e) {}

    // Tự động đồng bộ với Node.js API + SQL Server nếu khả dụng
    this.startPolling();
  }
};

// Khởi tạo
DataStore.init();

// ============================================================
// QUẢN LÝ GIỮ GHẾ 10 PHÚT (ĐỒNG BỘ QUA LOCALSTORAGE)
// ============================================================
const SeatHoldManager = {
  HOLD_DURATION_MS: 10 * 60 * 1000, // 10 phút

  getTabId() {
    try {
      let id = sessionStorage.getItem('TDMU_TAB_ID');
      if (!id) {
        id = 'tab_' + Math.random().toString(36).slice(2, 10) + '_' + Date.now();
        sessionStorage.setItem('TDMU_TAB_ID', id);
      }
      return id;
    } catch (e) {
      if (!this._fallbackTabId) this._fallbackTabId = 'tab_' + Date.now();
      return this._fallbackTabId;
    }
  },

  getAll() {
    let raw = null;
    try {
      raw = JSON.parse(localStorage.getItem('TDMU_DB_ghe_dang_giu') || '{}');
    } catch (e) {
      raw = {};
    }
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) raw = {};
    const now = Date.now();
    let changed = false;

    Object.keys(raw).forEach(suatId => {
      const suatHolds = raw[suatId];
      if (!suatHolds || typeof suatHolds !== 'object') {
        delete raw[suatId];
        changed = true;
        return;
      }
      Object.keys(suatHolds).forEach(seatId => {
        const h = suatHolds[seatId];
        if (!h || !h.expiresAt || h.expiresAt <= now) {
          delete suatHolds[seatId];
          changed = true;
        }
      });
      if (Object.keys(suatHolds).length === 0) {
        delete raw[suatId];
        changed = true;
      }
    });

    if (changed) {
      DataStore.set('ghe_dang_giu', raw);
    }
    return raw;
  },

  isMine(hold, context, currentUser) {
    if (!hold || !hold.expiresAt || hold.expiresAt <= Date.now()) return false;
    if (hold.context !== context) return false;
    if (context === 'staff') {
      return hold.tabId === this.getTabId();
    }
    if (hold.userId !== null && hold.userId !== undefined) {
      return !!(currentUser && Number(currentUser.ma_tk) === Number(hold.userId));
    }
    return !currentUser && hold.tabId === this.getTabId();
  },

  claimGuestHolds(user) {
    if (!user) return;
    const map = this.getAll();
    const tabId = this.getTabId();
    let changed = false;
    Object.keys(map).forEach(suatId => {
      const suatHolds = map[suatId];
      Object.keys(suatHolds).forEach(seatId => {
        const h = suatHolds[seatId];
        if (h && h.context === 'customer' && (h.userId === null || h.userId === undefined) && h.tabId === tabId) {
          h.userId = user.ma_tk;
          changed = true;
        }
      });
    });
    if (changed) {
      DataStore.set('ghe_dang_giu', map, true);
      if (DataStore.hasApi()) {
        fetch(`${DataStore.getApiBase()}/api/holds/claim`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ tab_id: tabId, user_id: user.ma_tk })
        }).catch(() => {});
      }
    }
  },

  getSeatHold(maSuat, seatId) {
    const map = this.getAll();
    return (map[maSuat] && map[maSuat][seatId]) || null;
  },

  holdSeat(maSuat, seatId, context, currentUser, expiresAtOverride) {
    const soldMap = DataStore.get('ghe_da_ban') || {};
    const soldSeats = soldMap[maSuat] || [];
    if (soldSeats.includes(seatId)) {
      return { ok: false, reason: 'sold' };
    }

    const map = this.getAll();
    if (!map[maSuat]) map[maSuat] = {};
    const existing = map[maSuat][seatId];
    if (existing && !this.isMine(existing, context, currentUser)) {
      return { ok: false, reason: 'held', expiresAt: existing.expiresAt };
    }

    const expiresAt = expiresAtOverride || (existing && existing.expiresAt) || (Date.now() + this.HOLD_DURATION_MS);
    const userId = (context === 'customer' && currentUser) ? currentUser.ma_tk : null;
    map[maSuat][seatId] = {
      context: context,
      tabId: this.getTabId(),
      userId: userId,
      expiresAt: expiresAt
    };
    DataStore.set('ghe_dang_giu', map, true);

    if (DataStore.hasApi()) {
      fetch(`${DataStore.getApiBase()}/api/holds/acquire`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ma_suat: maSuat,
          seat_id: seatId,
          context: context,
          tab_id: this.getTabId(),
          user_id: userId,
          expires_at: expiresAt
        })
      }).then(async r => {
        if (r.status === 409) {
          const j = await r.json().catch(() => ({}));
          await DataStore.syncFromServer(true);
          if (typeof window !== 'undefined' && typeof window.dispatchEvent === 'function') {
            window.dispatchEvent(new CustomEvent('tdmu:hold-conflict', { detail: { maSuat, seatId, reason: j.reason, expiresAt: j.expiresAt } }));
          }
        } else if (r.ok) {
          const j = await r.json().catch(() => ({}));
          if (j && j.version) DataStore._syncVersion = Math.max(DataStore._syncVersion, Number(j.version) || 0);
        }
      }).catch(() => {});
    }

    return { ok: true, expiresAt };
  },

  releaseSeat(maSuat, seatId, context, currentUser) {
    const map = this.getAll();
    if (!map[maSuat] || !map[maSuat][seatId]) return;
    if (this.isMine(map[maSuat][seatId], context, currentUser)) {
      delete map[maSuat][seatId];
      if (Object.keys(map[maSuat]).length === 0) delete map[maSuat];
      DataStore.set('ghe_dang_giu', map, true);
      if (DataStore.hasApi()) {
        fetch(`${DataStore.getApiBase()}/api/holds/release`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            ma_suat: maSuat,
            seats: [seatId],
            context: context,
            tab_id: this.getTabId(),
            user_id: (context === 'customer' && currentUser) ? currentUser.ma_tk : null
          })
        }).catch(() => {});
      }
    }
  },

  releaseSeats(maSuat, seatIds, context, currentUser) {
    if (!maSuat || !Array.isArray(seatIds) || seatIds.length === 0) return;
    const map = this.getAll();
    if (!map[maSuat]) return;
    let changed = false;
    seatIds.forEach(seatId => {
      if (map[maSuat][seatId] && this.isMine(map[maSuat][seatId], context, currentUser)) {
        delete map[maSuat][seatId];
        changed = true;
      }
    });
    if (Object.keys(map[maSuat]).length === 0) {
      delete map[maSuat];
      changed = true;
    }
    if (changed) {
      DataStore.set('ghe_dang_giu', map, true);
      if (DataStore.hasApi()) {
        fetch(`${DataStore.getApiBase()}/api/holds/release`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            ma_suat: maSuat,
            seats: seatIds,
            context: context,
            tab_id: this.getTabId(),
            user_id: (context === 'customer' && currentUser) ? currentUser.ma_tk : null
          })
        }).catch(() => {});
      }
    }
  },

  getMyHeldSeats(maSuat, context, currentUser) {
    const map = this.getAll();
    const suatHolds = map[maSuat] || {};
    const seats = [];
    let earliestExpiresAt = null;
    Object.keys(suatHolds).forEach(seatId => {
      const h = suatHolds[seatId];
      if (this.isMine(h, context, currentUser)) {
        seats.push(seatId);
        if (!earliestExpiresAt || h.expiresAt < earliestExpiresAt) {
          earliestExpiresAt = h.expiresAt;
        }
      }
    });
    return { seats, earliestExpiresAt };
  },

  formatRemaining(expiresAt) {
    const diffSec = Math.max(0, Math.ceil((expiresAt - Date.now()) / 1000));
    const m = String(Math.floor(diffSec / 60)).padStart(2, '0');
    const s = String(diffSec % 60).padStart(2, '0');
    return `${m}:${s}`;
  }
};

// ============================================================
// KIỂM TRA THỜI GIAN SUẤT CHIẾU & RÀNG BUỘC HỦY VÉ (TRƯỚC 5 TIẾNG)
// ============================================================
function getOrderShowtimeDate(order) {
  if (!order) return null;
  let dateStr = order.ngay_chieu || '';
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
    const matchDate = String(order.suat_chieu || '').match(/(\d{4}-\d{2}-\d{2})/);
    if (matchDate) {
      dateStr = matchDate[1];
    } else if (order.ngay_tao && /^\d{4}-\d{2}-\d{2}/.test(order.ngay_tao)) {
      dateStr = order.ngay_tao.substring(0, 10);
    } else {
      dateStr = SEED_TODAY_STR;
    }
  }

  let timeStr = order.gio_bat_dau || '';
  if (!/^\d{1,2}:\d{2}$/.test(timeStr)) {
    const matchTime = String(order.suat_chieu || '').match(/(\d{1,2}:\d{2})/);
    timeStr = matchTime ? matchTime[1] : '00:00';
  }
  const parts = timeStr.split(':');
  const hh = parts[0].padStart(2, '0');
  const mm = parts[1].padStart(2, '0');
  const dt = new Date(`${dateStr}T${hh}:${mm}:00`);
  return isNaN(dt.getTime()) ? null : dt;
}

function getShowtimeDateTime(suat) {
  if (!suat) return null;
  const dateStr = /^\d{4}-\d{2}-\d{2}$/.test(suat.ngay_chieu || '') ? suat.ngay_chieu : SEED_TOMORROW_STR;
  const timeMatch = String(suat.gio_bat_dau || '00:00').match(/(\d{1,2}):(\d{2})/);
  const hh = timeMatch ? timeMatch[1].padStart(2, '0') : '00';
  const mm = timeMatch ? timeMatch[2].padStart(2, '0') : '00';
  const dt = new Date(`${dateStr}T${hh}:${mm}:00`);
  return isNaN(dt.getTime()) ? null : dt;
}

function isShowtimePast(suat) {
  const dt = getShowtimeDateTime(suat);
  if (!dt) return false;
  return dt.getTime() <= Date.now();
}

function canCancelOrder(order) {
  if (!order || order.trang_thai === 'Đã hủy' || order.da_soat) {
    return { allowed: false, reason: order && order.da_soat ? 'Vé đã được soát vào phòng chiếu' : 'Vé đã bị hủy' };
  }
  const showDt = getOrderShowtimeDate(order);
  if (!showDt) {
    return { allowed: false, reason: 'Không xác định được thời gian suất chiếu' };
  }
  const diffMs = showDt.getTime() - Date.now();
  const fiveHoursMs = 5 * 60 * 60 * 1000;
  if (diffMs < fiveHoursMs) {
    return {
      allowed: false,
      reason: diffMs <= 0
        ? 'Suất chiếu đã bắt đầu hoặc kết thúc'
        : 'Chỉ được hủy vé trước giờ chiếu ít nhất 5 tiếng'
    };
  }
  return { allowed: true, hoursLeft: (diffMs / (60 * 60 * 1000)).toFixed(1) };
}

// ============================================================
// HÀM TIỆN ÍCH DÙNG CHUNG
// ============================================================
function formatMoney(amount) {
  return Number(amount || 0).toLocaleString('vi-VN') + ' đ';
}

function getQRCodeUrl(data, size = 180) {
  return `https://api.qrserver.com/v1/create-qr-code/?size=${size}x${size}&data=${encodeURIComponent(data)}`;
}

function getVietQRUrl(amount, memo) {
  const bank = 'MB';
  const account = '0912345678';
  const name = 'RAP PHIM TDMU';
  return `https://img.vietqr.io/image/${bank}-${account}-compact2.png?amount=${amount}&addInfo=${encodeURIComponent(memo)}&accountName=${encodeURIComponent(name)}`;
}
