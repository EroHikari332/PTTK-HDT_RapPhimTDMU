/* ============================================================
   APP.JS - Logic chính Website Rạp Chiếu Phim TDMU
   Mô phỏng kết nối SQL Server qua dữ liệu mẫu (localStorage)
   Trong thực tế: thay các hàm DB bằng API calls tới backend
   ============================================================ */

'use strict';

// ============================================================
// 1. CƠ SỞ DỮ LIỆU GIẢ LẬP (Thay bằng API thực tế)
// ============================================================

// Dữ liệu mẫu - khởi tạo khi chưa có trong localStorage
const SEED_DATA = {
  raps: [
    { ma_rap: 1, ten_rap: 'Rạp TDMU - Cơ sở chính', dia_chi: '6 Trần Văn Ơn, Phú Hòa, Thủ Dầu Một', trang_thai: 'HoatDong' },
    { ma_rap: 2, ten_rap: 'Rạp TDMU - Cơ sở phụ', dia_chi: 'Khu B, Trường ĐH Thủ Dầu Một', trang_thai: 'HoatDong' }
  ],
  the_loais: [
    {ma_the_loai:1,ten:'Hành động'},{ma_the_loai:2,ten:'Hài hước'},
    {ma_the_loai:3,ten:'Kinh dị'},{ma_the_loai:4,ten:'Tình cảm'},
    {ma_the_loai:5,ten:'Hoạt hình'},{ma_the_loai:6,ten:'Khoa học viễn tưởng'},
    {ma_the_loai:7,ten:'Tâm lý'},{ma_the_loai:8,ten:'Lịch sử'}
  ],
  loai_ghes: [
    {ma:1,ten:'Thường',so_cho:1,gia_base:85000},
    {ma:2,ten:'VIP',so_cho:1,gia_base:130000},
    {ma:3,ten:'Đôi',so_cho:2,gia_base:220000}
  ],
  combos: [
    {ma_combo:1,ten:'Combo 1 - Nhỏ',mo_ta:'1 bắp rang + 1 nước ngọt nhỏ',gia:55000,trang_thai:'DangBan'},
    {ma_combo:2,ten:'Combo 2 - Vừa',mo_ta:'1 bắp rang vừa + 2 nước ngọt vừa',gia:90000,trang_thai:'DangBan'},
    {ma_combo:3,ten:'Combo 3 - Lớn',mo_ta:'1 bắp rang lớn + 2 nước + 1 hotdog',gia:130000,trang_thai:'DangBan'},
    {ma_combo:4,ten:'Combo Đôi',mo_ta:'2 bắp rang vừa + 2 nước ngọt lớn',gia:150000,trang_thai:'DangBan'}
  ],
  phims: [
    {ma_phim:1,ten_phim:'Avengers: Endgame',thoi_luong:181,do_tuoi:'T13',ngon_ngu:'Tiếng Anh / Phụ đề Việt',
     dao_dien:'Anthony & Joe Russo',dien_vien:'Robert Downey Jr., Chris Evans, Scarlett Johansson',
     mo_ta:'Sau thất bại trước Thanos, các Avengers tập hợp để đảo ngược thiệt hại và khôi phục lại vũ trụ. Trận chiến cuối cùng định đoạt số phận của toàn bộ nhân loại.',
     poster_url:'https://image.tmdb.org/t/p/w500/or06FN3Dka5tukK1e9sl16pB3iy.jpg',
     trailer_url:'https://www.youtube.com/embed/TcMBFSGVi1c',ngay_khoi_chieu:'2024-10-15',trang_thai:'DangChieu',the_loais:[1,6]},
    {ma_phim:2,ten_phim:'Deadpool & Wolverine',thoi_luong:128,do_tuoi:'T18',ngon_ngu:'Tiếng Anh / Phụ đề Việt',
     dao_dien:'Shawn Levy',dien_vien:'Ryan Reynolds, Hugh Jackman',
     mo_ta:'Deadpool và Wolverine cùng nhau chiến đấu để cứu đa vũ trụ Marvel trong chuyến phiêu lưu hài hước và hành động không ngừng nghỉ.',
     poster_url:'https://image.tmdb.org/t/p/w500/8cdWjvZQUExUUTzyp4t6EDMubfO.jpg',
     trailer_url:'https://www.youtube.com/embed/73_1biulkYk',ngay_khoi_chieu:'2024-11-01',trang_thai:'DangChieu',the_loais:[1,2]},
    {ma_phim:3,ten_phim:'Inside Out 2',thoi_luong:100,do_tuoi:'P',ngon_ngu:'Tiếng Anh / Phụ đề Việt',
     dao_dien:'Kelsey Mann',dien_vien:'Amy Poehler, Maya Hawke',
     mo_ta:'Riley bước vào tuổi teen và các cảm xúc mới xuất hiện, tạo ra sự hỗn loạn trong tâm trí cô bé khi cô phải đối mặt với những thay đổi lớn trong cuộc đời.',
     poster_url:'https://image.tmdb.org/t/p/w500/vpnVM9B6NMmQpWeZvzLvDESb2QY.jpg',
     trailer_url:'https://www.youtube.com/embed/LEjhY15eCx0',ngay_khoi_chieu:'2024-11-15',trang_thai:'DangChieu',the_loais:[2,5]},
    {ma_phim:4,ten_phim:'Transformers One',thoi_luong:104,do_tuoi:'T13',ngon_ngu:'Tiếng Anh / Phụ đề Việt',
     dao_dien:'Josh Cooley',dien_vien:'Chris Hemsworth, Brian Tyree Henry',
     mo_ta:'Nguồn gốc bí ẩn của hai huyền thoại Transformers: Optimus Prime và Megatron - câu chuyện về tình bạn và phản bội chưa được kể.',
     poster_url:'https://image.tmdb.org/t/p/w500/qbkAqmmEIZfrCO8ZQAuIuVMlWoV.jpg',
     trailer_url:'https://www.youtube.com/embed/JD2BYMd82V0',ngay_khoi_chieu:'2024-12-01',trang_thai:'SapChieu',the_loais:[1,6]},
    {ma_phim:5,ten_phim:'The Wild Robot',thoi_luong:102,do_tuoi:'P',ngon_ngu:'Tiếng Anh / Phụ đề Việt',
     dao_dien:'Chris Sanders',dien_vien:'Lupita Nyong\'o, Pedro Pascal',
     mo_ta:'Robot Roz bị trôi dạt lên một hoang đảo và phải thích nghi với thiên nhiên hoang dã, học cách yêu thương và bảo vệ những sinh linh xung quanh.',
     poster_url:'https://image.tmdb.org/t/p/w500/wTnV0TESA5ooxMYvCZO1kBkFNDX.jpg',
     trailer_url:'https://www.youtube.com/embed/jEBFG7zCCmg',ngay_khoi_chieu:'2024-12-10',trang_thai:'SapChieu',the_loais:[2,5]}
  ],
  phong_chieus: [
    {ma_phong:1,ma_rap:1,ten_phong:'Phòng 1',so_hang:8,so_ghe_moi_hang:10,trang_thai:'HoatDong'},
    {ma_phong:2,ma_rap:1,ten_phong:'Phòng 2 VIP',so_hang:6,so_ghe_moi_hang:8,trang_thai:'HoatDong'},
    {ma_phong:3,ma_rap:1,ten_phong:'Phòng 3',so_hang:7,so_ghe_moi_hang:12,trang_thai:'HoatDong'}
  ],
  suat_chieus: [
    {ma_suat:1,ma_phim:1,ma_phong:1,gio_bat_dau:'2026-11-20T09:00',gio_ket_thuc:'2026-11-20T12:01',trang_thai:'SapChieu'},
    {ma_suat:2,ma_phim:1,ma_phong:1,gio_bat_dau:'2026-11-20T14:00',gio_ket_thuc:'2026-11-20T17:01',trang_thai:'SapChieu'},
    {ma_suat:3,ma_phim:1,ma_phong:2,gio_bat_dau:'2026-11-20T19:30',gio_ket_thuc:'2026-11-20T22:31',trang_thai:'SapChieu'},
    {ma_suat:4,ma_phim:2,ma_phong:1,gio_bat_dau:'2026-11-21T10:00',gio_ket_thuc:'2026-11-21T12:08',trang_thai:'SapChieu'},
    {ma_suat:5,ma_phim:2,ma_phong:2,gio_bat_dau:'2026-11-21T15:30',gio_ket_thuc:'2026-11-21T17:38',trang_thai:'SapChieu'},
    {ma_suat:6,ma_phim:3,ma_phong:3,gio_bat_dau:'2026-11-20T08:30',gio_ket_thuc:'2026-11-20T10:10',trang_thai:'SapChieu'},
    {ma_suat:7,ma_phim:3,ma_phong:3,gio_bat_dau:'2026-11-21T13:00',gio_ket_thuc:'2026-11-21T14:40',trang_thai:'SapChieu'},
    {ma_suat:8,ma_phim:4,ma_phong:1,gio_bat_dau:'2026-11-22T09:00',gio_ket_thuc:'2026-11-22T10:44',trang_thai:'SapChieu'},
    {ma_suat:9,ma_phim:5,ma_phong:2,gio_bat_dau:'2026-11-22T14:00',gio_ket_thuc:'2026-11-22T15:42',trang_thai:'SapChieu'}
  ],
  tai_khoans: [
    {ma_tk:1,email:'admin@tdmu.edu.vn',sdt:'0901000001',mat_khau:'123456',vai_tro:'QuanLy',trang_thai:'HoatDong',ho_ten:'Admin TDMU'},
    {ma_tk:2,email:'banve@tdmu.edu.vn',sdt:'0901000002',mat_khau:'123456',vai_tro:'NhanVien',trang_thai:'HoatDong',ho_ten:'Nguyễn Văn An',chuc_vu:'NV bán vé',ma_nv_code:'NV001'},
    {ma_tk:3,email:'soatve@tdmu.edu.vn',sdt:'0901000003',mat_khau:'123456',vai_tro:'NhanVien',trang_thai:'HoatDong',ho_ten:'Trần Thị Bình',chuc_vu:'NV soát vé',ma_nv_code:'NV002'},
    {ma_tk:4,email:'khachhang@gmail.com',sdt:'0901000004',mat_khau:'123456',vai_tro:'KhachHang',trang_thai:'HoatDong',ho_ten:'Lê Văn Khách',ma_so_sv_cb:'2424802010999',doi_tuong:'SVTDMU'}
  ],
  khuyen_mais: [
    {ma_km:1,ma_code:'SVTDMU10',ten_km:'Ưu đãi SV TDMU 10%',loai_giam:'PhanTram',gia_tri:10,ngay_bat_dau:'2024-01-01',ngay_ket_thuc:'2026-12-31',doi_tuong:'SVTDMU',so_luot_toi_da:null,so_luot_da_dung:0,trang_thai:'HoatDong'},
    {ma_km:2,ma_code:'CBTDMU15',ten_km:'Ưu đãi CB TDMU 15%',loai_giam:'PhanTram',gia_tri:15,ngay_bat_dau:'2024-01-01',ngay_ket_thuc:'2026-12-31',doi_tuong:'CBTDMU',so_luot_toi_da:null,so_luot_da_dung:0,trang_thai:'HoatDong'},
    {ma_km:3,ma_code:'GIAMGIA50',ten_km:'Giảm 50.000đ',loai_giam:'SoTien',gia_tri:50000,ngay_bat_dau:'2024-11-01',ngay_ket_thuc:'2026-12-31',doi_tuong:'TatCa',so_luot_toi_da:100,so_luot_da_dung:25,trang_thai:'HoatDong'},
    {ma_km:4,ma_code:'KHAIMA20',ten_km:'Khách mới giảm 20%',loai_giam:'PhanTram',gia_tri:20,ngay_bat_dau:'2024-11-01',ngay_ket_thuc:'2026-12-31',doi_tuong:'TatCa',so_luot_toi_da:50,so_luot_da_dung:10,trang_thai:'HoatDong'}
  ],
  don_dat_ves: [],  // Đơn đặt vé - sẽ được tạo khi người dùng đặt
  ves: [],          // Vé - mỗi đơn có thể có nhiều vé
  thanh_toans: []   // Thanh toán
};

// ============================================================
// 2. DATABASE SERVICE (Lớp trừu tượng hóa dữ liệu)
// ============================================================
const DB = {
  // Khởi tạo dữ liệu
  init() {
    if (!localStorage.getItem('tdmu_initialized')) {
      Object.keys(SEED_DATA).forEach(key => {
        localStorage.setItem('tdmu_' + key, JSON.stringify(SEED_DATA[key]));
      });
      localStorage.setItem('tdmu_initialized', '1');
      console.log('✅ Database khởi tạo thành công');
    }
  },
  get(table) { return JSON.parse(localStorage.getItem('tdmu_' + table) || '[]'); },
  set(table, data) { localStorage.setItem('tdmu_' + table, JSON.stringify(data)); },
  add(table, item) {
    const data = this.get(table);
    const maxId = data.length > 0 ? Math.max(...data.map(d => d.ma || d.ma_don || d.ma_ve || d.ma_tt || 0)) : 0;
    item.id_auto = maxId + 1;
    data.push(item);
    this.set(table, data);
    return item;
  },
  update(table, predicate, updates) {
    const data = this.get(table);
    const idx = data.findIndex(predicate);
    if (idx !== -1) { data[idx] = { ...data[idx], ...updates }; this.set(table, data); return true; }
    return false;
  },
  reset() { localStorage.removeItem('tdmu_initialized'); this.init(); showToast('Đã reset dữ liệu!', 'info'); }
};

// ============================================================
// 3. TRẠNG THÁI ỨNG DỤNG (Application State)
// ============================================================
const APP = {
  currentUser: null,       // Người dùng hiện tại
  currentPage: 'home',     // Trang đang xem
  selectedPhim: null,      // Phim đang chọn
  selectedSuat: null,      // Suất chiếu đang chọn
  selectedSeats: [],        // Ghế đang chọn
  selectedCombos: {},       // Combo đang chọn {ma_combo: so_luong}
  appliedPromo: null,       // Mã khuyến mãi đã áp dụng
  currentDon: null,         // Đơn đặt vé hiện tại
  holdTimer: null,          // Timer giữ ghế 10 phút
  adminSection: 'dashboard' // Mục quản lý đang xem
};

// ============================================================
// 4. TIỆN ÍCH (Utility Functions)
// ============================================================

/** Định dạng tiền tệ VND */
function formatMoney(amount) {
  return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(amount);
}

/** Định dạng ngày giờ */
function formatDate(str) {
  if (!str) return '';
  const d = new Date(str);
  return d.toLocaleDateString('vi-VN', { weekday: 'short', day: '2-digit', month: '2-digit', year: 'numeric' });
}
function formatDateTime(str) {
  if (!str) return '';
  const d = new Date(str);
  return d.toLocaleString('vi-VN');
}
function formatTime(str) {
  if (!str) return '';
  const d = new Date(str);
  return d.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });
}

/** Hiển thị toast thông báo */
function showToast(msg, type = 'info', duration = 3500) {
  const icons = { success: '✅', error: '❌', warning: '⚠️', info: 'ℹ️' };
  const container = document.getElementById('toastContainer');
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.innerHTML = `<span>${icons[type]}</span><span>${msg}</span>`;
  container.appendChild(toast);
  setTimeout(() => { toast.style.opacity = '0'; toast.style.transform = 'translateX(100%)'; toast.style.transition = 'all 0.3s'; setTimeout(() => toast.remove(), 300); }, duration);
}

/** Tạo mã ngẫu nhiên */
function genCode(prefix = 'DDV') {
  return prefix + Date.now().toString(36).toUpperCase() + Math.random().toString(36).substr(2,4).toUpperCase();
}

/** Tạo mã QR giả lập */
function genQR() { return 'QR_' + genCode('VE'); }

/** Hiển thị/ẩn loading */
function showLoading(show = true) {
  document.getElementById('loadingOverlay').style.display = show ? 'flex' : 'none';
}

/** Mô phỏng delay mạng */
function simulateDelay(ms = 500) { return new Promise(r => setTimeout(r, ms)); }

/** Kiểm tra email hợp lệ */
function isValidEmail(email) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email); }

/** Kiểm tra SĐT hợp lệ */
function isValidPhone(phone) { return /^(0|\+84)[3-9]\d{8}$/.test(phone); }

/** Tính giá vé theo suất chiếu và loại ghế */
function tinhGiaVe(ma_suat, ma_loai_ghe) {
  const loaiGhe = DB.get('loai_ghes').find(l => l.ma === ma_loai_ghe);
  if (!loaiGhe) return 0;
  const suat = DB.get('suat_chieus').find(s => s.ma_suat === ma_suat);
  const gio = suat ? new Date(suat.gio_bat_dau).getHours() : 14;
  const ngayTuan = suat ? new Date(suat.gio_bat_dau).getDay() : 2;
  const isCuoiTuan = ngayTuan === 0 || ngayTuan === 6;
  // Hệ số
  const heSoNgay = isCuoiTuan ? 1.2 : 1;
  const heSoGio = gio < 12 ? 0.85 : (gio >= 18 ? 1.1 : 1);
  return Math.round(loaiGhe.gia_base * heSoNgay * heSoGio / 1000) * 1000;
}

// ============================================================
// 5. ĐIỀU HƯỚNG TRANG (Navigation)
// ============================================================

/** Chuyển trang */
function navigate(pageId) {
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  document.querySelectorAll('.nav-link').forEach(l => l.classList.remove('active'));
  const page = document.getElementById('page-' + pageId);
  if (page) {
    page.classList.add('active');
    APP.currentPage = pageId;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
  const navLink = document.querySelector(`.nav-link[data-page="${pageId}"]`);
  if (navLink) navLink.classList.add('active');
  // Tải dữ liệu tương ứng
  loadPageData(pageId);
}

/** Tải dữ liệu khi vào trang */
function loadPageData(pageId) {
  switch (pageId) {
    case 'home': renderPhimGrid('filmGridHome', null, null, 'DangChieu', 6); break;
    case 'movies': renderPhimGrid('filmGridAll'); renderFilterOptions(); break;
    case 'my-tickets': renderMyTickets(); break;
    case 'admin': renderAdminDashboard(); break;
    case 'staff': renderStaffInterface(); break;
  }
}

// ============================================================
// 6. XÁC THỰC NGƯỜI DÙNG (Authentication)
// ============================================================

/** Đăng nhập */
async function doLogin(email, password) {
  showLoading(true);
  await simulateDelay(600);
  const tks = DB.get('tai_khoans');
  const user = tks.find(u => (u.email === email || u.sdt === email) && u.mat_khau === password);
  showLoading(false);
  if (!user) { showToast('Email/SĐT hoặc mật khẩu không đúng!', 'error'); return false; }
  if (user.trang_thai !== 'HoatDong') { showToast('Tài khoản bị khóa! Liên hệ quản lý rạp.', 'error'); return false; }
  APP.currentUser = user;
  localStorage.setItem('tdmu_current_user', JSON.stringify(user));
  updateNavbar();
  closeModal('modalLogin');
  showToast(`Chào mừng, ${user.ho_ten}! 🎬`, 'success');
  // Điều hướng theo vai trò
  if (user.vai_tro === 'QuanLy') navigate('admin');
  else if (user.vai_tro === 'NhanVien') navigate('staff');
  else navigate('home');
  return true;
}

/** Đăng ký */
async function doRegister(data) {
  showLoading(true);
  await simulateDelay(800);
  const tks = DB.get('tai_khoans');
  if (tks.find(u => u.email === data.email)) { showLoading(false); showToast('Email đã được sử dụng!', 'error'); return false; }
  if (tks.find(u => u.sdt === data.sdt)) { showLoading(false); showToast('Số điện thoại đã được sử dụng!', 'error'); return false; }
  const newId = Math.max(...tks.map(u => u.ma_tk)) + 1;
  const newUser = {
    ma_tk: newId, email: data.email, sdt: data.sdt, mat_khau: data.mat_khau,
    vai_tro: 'KhachHang', trang_thai: 'HoatDong', ho_ten: data.ho_ten,
    ma_so_sv_cb: data.ma_so || '', doi_tuong: data.ma_so ? 'SVTDMU' : 'BenNgoai'
  };
  tks.push(newUser);
  DB.set('tai_khoans', tks);
  showLoading(false);
  APP.currentUser = newUser;
  localStorage.setItem('tdmu_current_user', JSON.stringify(newUser));
  updateNavbar();
  closeModal('modalRegister');
  showToast(`Đăng ký thành công! Chào mừng ${data.ho_ten} 🎉`, 'success');
  navigate('home');
  return true;
}

/** Đăng xuất */
function doLogout() {
  APP.currentUser = null;
  localStorage.removeItem('tdmu_current_user');
  updateNavbar();
  navigate('home');
  showToast('Đã đăng xuất!', 'info');
}

/** Cập nhật thông tin cá nhân */
async function doUpdateProfile(data) {
  showLoading(true);
  await simulateDelay(500);
  const tks = DB.get('tai_khoans');
  const idx = tks.findIndex(u => u.ma_tk === APP.currentUser.ma_tk);
  if (idx !== -1) {
    Object.assign(tks[idx], data);
    DB.set('tai_khoans', tks);
    APP.currentUser = tks[idx];
    localStorage.setItem('tdmu_current_user', JSON.stringify(APP.currentUser));
  }
  showLoading(false);
  showToast('Cập nhật thông tin thành công!', 'success');
  updateNavbar();
}

/** Đổi mật khẩu */
async function doChangePassword(matKhauCu, matKhauMoi) {
  if (APP.currentUser.mat_khau !== matKhauCu) { showToast('Mật khẩu cũ không chính xác!', 'error'); return false; }
  showLoading(true);
  await simulateDelay(500);
  const tks = DB.get('tai_khoans');
  const idx = tks.findIndex(u => u.ma_tk === APP.currentUser.ma_tk);
  tks[idx].mat_khau = matKhauMoi;
  DB.set('tai_khoans', tks);
  APP.currentUser.mat_khau = matKhauMoi;
  localStorage.setItem('tdmu_current_user', JSON.stringify(APP.currentUser));
  showLoading(false);
  showToast('Đổi mật khẩu thành công!', 'success');
  closeModal('modalChangePassword');
  return true;
}

/** Cập nhật thanh navbar */
function updateNavbar() {
  const user = APP.currentUser;
  const navGuest = document.getElementById('navGuest');
  const navUser = document.getElementById('navUser');
  if (!user) {
    navGuest.classList.remove('hidden');
    navUser.classList.add('hidden');
  } else {
    navGuest.classList.add('hidden');
    navUser.classList.remove('hidden');
    document.getElementById('navUserName').textContent = user.ho_ten.split(' ').pop();
    document.getElementById('navUserAvatar').textContent = user.ho_ten.charAt(0).toUpperCase();
    // Hiển thị/ẩn menu admin
    document.getElementById('navLinkAdmin').style.display = user.vai_tro === 'QuanLy' ? '' : 'none';
    document.getElementById('navLinkStaff').style.display = user.vai_tro === 'NhanVien' ? '' : 'none';
  }
}

// ============================================================
// 7. HIỂN THỊ PHIM (Film Display)
// ============================================================

/** Render lưới phim */
function renderPhimGrid(containerId, keyword = null, theLoaiFilter = null, trangThaiFilter = null, limit = null) {
  let phims = DB.get('phims');
  if (trangThaiFilter) phims = phims.filter(p => p.trang_thai === trangThaiFilter);
  if (theLoaiFilter) phims = phims.filter(p => p.the_loais && p.the_loais.includes(Number(theLoaiFilter)));
  if (keyword) phims = phims.filter(p => p.ten_phim.toLowerCase().includes(keyword.toLowerCase()));
  if (limit) phims = phims.slice(0, limit);

  const container = document.getElementById(containerId);
  if (!container) return;
  if (phims.length === 0) {
    container.innerHTML = `<div class="text-center text-muted p-3">Không tìm thấy phim phù hợp 🎬</div>`;
    return;
  }
  container.innerHTML = phims.map(p => `
    <div class="film-card" onclick="showFilmDetail(${p.ma_phim})">
      <div class="film-card-poster">
        <img src="${p.poster_url}" alt="${p.ten_phim}" loading="lazy" onerror="this.src='https://via.placeholder.com/200x300/1a1a2e/e50914?text=🎬'">
        <span class="film-badge ${p.trang_thai === 'DangChieu' ? 'badge-showing' : 'badge-upcoming'}">
          ${p.trang_thai === 'DangChieu' ? '🎬 Đang chiếu' : '🔜 Sắp chiếu'}
        </span>
        <span class="age-badge">${p.do_tuoi}</span>
        <div class="film-card-overlay">
          <button class="btn btn-primary btn-sm" onclick="event.stopPropagation();showFilmDetail(${p.ma_phim})">🎟 Đặt vé</button>
        </div>
      </div>
      <div class="film-card-body">
        <div class="film-card-title" title="${p.ten_phim}">${p.ten_phim}</div>
        <div class="film-card-meta">⏱ ${p.thoi_luong} phút | 🎭 ${p.ngon_ngu}</div>
        <div class="film-card-genres">
          ${(p.the_loais || []).slice(0,2).map(id => {
            const tl = DB.get('the_loais').find(t => t.ma_the_loai === id);
            return tl ? `<span class="genre-tag">${tl.ten}</span>` : '';
          }).join('')}
        </div>
      </div>
    </div>
  `).join('');
}

/** Render options filter thể loại */
function renderFilterOptions() {
  const sel = document.getElementById('filterTheLoai');
  if (!sel) return;
  const theLoais = DB.get('the_loais');
  sel.innerHTML = '<option value="">-- Tất cả thể loại --</option>' +
    theLoais.map(t => `<option value="${t.ma_the_loai}">${t.ten}</option>`).join('');
}

/** Lọc phim */
function filterPhims() {
  const keyword = document.getElementById('searchFilmInput').value.trim();
  const theLoai = document.getElementById('filterTheLoai').value;
  const trangThai = document.getElementById('filterTrangThai').value;
  renderPhimGrid('filmGridAll', keyword, theLoai, trangThai);
}

/** Hiển thị chi tiết phim */
function showFilmDetail(maPhim) {
  const phim = DB.get('phims').find(p => p.ma_phim === maPhim);
  if (!phim) return;
  APP.selectedPhim = phim;
  const theLoais = DB.get('the_loais');
  const suatChieus = DB.get('suat_chieus').filter(s => s.ma_phim === maPhim && s.trang_thai !== 'DaChieu');
  const phongs = DB.get('phong_chieus');

  // Nhóm suất chiếu theo ngày
  const suatByDate = {};
  suatChieus.forEach(s => {
    const date = s.gio_bat_dau.split('T')[0];
    if (!suatByDate[date]) suatByDate[date] = [];
    suatByDate[date].push(s);
  });

  document.getElementById('filmDetailContent').innerHTML = `
    <!-- Thông tin phim -->
    <div class="film-detail-hero">
      <div class="film-poster-lg">
        <img src="${phim.poster_url}" alt="${phim.ten_phim}" onerror="this.src='https://via.placeholder.com/240x360/1a1a2e/e50914?text=🎬'">
      </div>
      <div class="film-info-main">
        <div class="film-title-lg">${phim.ten_phim}</div>
        <div class="film-meta-row">
          <div class="film-meta-item">🎭 <span class="badge badge-${phim.do_tuoi === 'P' ? 'success' : 'warning'}">${phim.do_tuoi}</span></div>
          <div class="film-meta-item">⏱ ${phim.thoi_luong} phút</div>
          <div class="film-meta-item">🌐 ${phim.ngon_ngu}</div>
          <div class="film-meta-item">📅 ${formatDate(phim.ngay_khoi_chieu)}</div>
        </div>
        <div class="film-card-genres mb-2">
          ${(phim.the_loais || []).map(id => {
            const tl = theLoais.find(t => t.ma_the_loai === id);
            return tl ? `<span class="genre-tag">${tl.ten}</span>` : '';
          }).join('')}
        </div>
        <div class="film-desc">${phim.mo_ta}</div>
        <div class="film-meta-item mb-1">🎬 <strong>Đạo diễn:</strong>&nbsp;${phim.dao_dien}</div>
        <div class="film-meta-item mb-3">🌟 <strong>Diễn viên:</strong>&nbsp;${phim.dien_vien}</div>
        ${phim.trailer_url ? `
          <button class="btn btn-outline btn-sm" onclick="document.getElementById('trailerModal').classList.remove('hidden')">
            ▶️ Xem Trailer
          </button>
          <div id="trailerModal" class="hidden mt-2" style="max-width:560px">
            <div style="position:relative;padding-top:56.25%;">
              <iframe src="${phim.trailer_url}" style="position:absolute;inset:0;width:100%;height:100%;border:none;border-radius:8px" allowfullscreen></iframe>
            </div>
          </div>
        ` : ''}
      </div>
    </div>

    <!-- Chọn suất chiếu -->
    <div class="mt-3">
      <div class="section-header"><div class="section-title"><div class="title-bar"></div>Chọn suất chiếu</div></div>
      ${Object.keys(suatByDate).length === 0
        ? '<p class="text-muted">Chưa có suất chiếu nào. Vui lòng quay lại sau!</p>'
        : Object.entries(suatByDate).map(([date, suats]) => `
          <div class="mb-3">
            <div class="text-muted mb-1" style="font-size:0.85rem;font-weight:600">📅 ${formatDate(date)}</div>
            <div class="showtime-grid">
              ${suats.map(s => {
                const phong = phongs.find(p => p.ma_phong === s.ma_phong);
                return `<button class="showtime-btn" onclick="selectSuat(${s.ma_suat})">
                  <div style="font-weight:700">${formatTime(s.gio_bat_dau)}</div>
                  <div style="font-size:0.75rem;color:var(--text-muted)">${phong ? phong.ten_phong : ''}</div>
                </button>`;
              }).join('')}
            </div>
          </div>
        `).join('')
      }
    </div>
  `;
  openModal('modalFilmDetail');
}

// ============================================================
// 8. ĐẶT VÉ TRỰC TUYẾN (Online Booking - UC09)
// ============================================================

/** Chọn suất chiếu */
function selectSuat(maSuat) {
  if (!APP.currentUser || APP.currentUser.vai_tro !== 'KhachHang') {
    showToast('Vui lòng đăng nhập để đặt vé!', 'warning');
    openModal('modalLogin');
    return;
  }
  const suat = DB.get('suat_chieus').find(s => s.ma_suat === maSuat);
  if (!suat) return;
  APP.selectedSuat = suat;
  APP.selectedSeats = [];
  APP.selectedCombos = {};
  APP.appliedPromo = null;
  renderSeatMap(maSuat);
  closeModal('modalFilmDetail');
  openModal('modalSeatSelect');
}

/** Render sơ đồ ghế */
function renderSeatMap(maSuat) {
  const suat = DB.get('suat_chieus').find(s => s.ma_suat === maSuat);
  if (!suat) return;
  const phong = DB.get('phong_chieus').find(p => p.ma_phong === suat.ma_phong);
  const phim = DB.get('phims').find(p => p.ma_phim === suat.ma_phim);
  const ves = DB.get('ves').filter(v => v.ma_suat === maSuat && v.trang_thai !== 'DaHuy');
  const giuGhes = DB.get('giu_ghes') || [];
  const now = new Date();

  // Header thông tin suất
  document.getElementById('seatModalTitle').textContent = `🎬 ${phim ? phim.ten_phim : ''} | ${formatTime(suat.gio_bat_dau)} | ${phong ? phong.ten_phong : ''}`;

  // Lấy ghế của phòng
  const tatCaGhe = generateSeats(phong);

  const seatContainer = document.getElementById('seatMapContent');
  if (!tatCaGhe.length) { seatContainer.innerHTML = '<p class="text-muted text-center">Không có dữ liệu ghế</p>'; return; }

  // Nhóm theo hàng
  const rows = {};
  tatCaGhe.forEach(g => {
    if (!rows[g.hang]) rows[g.hang] = [];
    rows[g.hang].push(g);
  });

  let html = `<div class="screen"></div><div class="screen-label">── MÀN HÌNH ──</div>`;
  Object.entries(rows).sort().forEach(([hang, ghes]) => {
    html += `<div class="seat-row"><div class="row-label">${hang}</div>`;
    ghes.sort((a,b) => a.so - b.so).forEach(g => {
      const loai = DB.get('loai_ghes').find(l => l.ma === g.ma_loai_ghe);
      const isSold = ves.find(v => v.ma_ghe === g.ma_ghe);
      const isHeld = giuGhes.find(h => h.ma_suat === maSuat && h.ma_ghe === g.ma_ghe && new Date(h.het_han) > now);
      const isSelected = APP.selectedSeats.some(s => s.ma_ghe === g.ma_ghe);
      let cls = 'seat';
      if (loai && loai.ma === 2) cls += ' vip';
      if (loai && loai.ma === 3) cls += ' double';
      if (isSold) cls += ' booked';
      else if (isHeld && !isSelected) cls += ' held';
      else if (isSelected) cls += ' selected';
      else cls += ' empty';
      const disabled = isSold || (isHeld && !isSelected);
      html += `<button class="${cls}" ${disabled ? 'disabled' : ''} onclick="toggleSeat(${JSON.stringify(g).replace(/"/g,"'")})"
        title="${hang}${g.so} - ${loai ? loai.ten : ''} - ${formatMoney(tinhGiaVe(maSuat, g.ma_loai_ghe))}">
        ${hang}${g.so}
      </button>`;
    });
    html += '</div>';
  });

  html += `
    <div class="seat-legend">
      <div class="legend-item"><div class="legend-box" style="background:var(--seat-empty)"></div> Trống</div>
      <div class="legend-item"><div class="legend-box" style="background:var(--seat-booked)"></div> Đã bán</div>
      <div class="legend-item"><div class="legend-box" style="background:var(--seat-held)"></div> Đang giữ</div>
      <div class="legend-item"><div class="legend-box" style="background:var(--seat-selected)"></div> Đang chọn</div>
      <div class="legend-item"><div class="legend-box" style="background:var(--seat-vip)"></div> VIP</div>
      <div class="legend-item"><div class="legend-box" style="background:var(--seat-double)"></div> Ghế đôi</div>
    </div>
  `;
  seatContainer.innerHTML = html;
  updateSeatOrderSummary();
}

/** Tạo danh sách ghế từ thông tin phòng */
function generateSeats(phong) {
  if (!phong) return [];
  const hangLabels = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
  const seats = [];
  for (let h = 0; h < phong.so_hang; h++) {
    const hang = hangLabels[h];
    for (let s = 1; s <= phong.so_ghe_moi_hang; s++) {
      // Hàng cuối là VIP (phòng 1,2), phòng 2 cột đôi hàng cuối
      let ma_loai = 1; // Thường
      if (phong.ma_phong === 2 && h >= phong.so_hang - 2) ma_loai = 3; // Ghế đôi
      else if (h >= phong.so_hang - 2) ma_loai = 2; // VIP
      seats.push({ ma_ghe: (phong.ma_phong * 1000) + (h * 100) + s, ma_phong: phong.ma_phong, ma_loai_ghe: ma_loai, hang, so: s });
    }
  }
  return seats;
}

/** Chọn/bỏ chọn ghế */
function toggleSeat(ghe) {
  if (typeof ghe === 'string') ghe = JSON.parse(ghe.replace(/'/g,'"'));
  const idx = APP.selectedSeats.findIndex(s => s.ma_ghe === ghe.ma_ghe);
  if (idx !== -1) {
    APP.selectedSeats.splice(idx, 1);
  } else {
    if (APP.selectedSeats.length >= 8) { showToast('Tối đa 8 ghế mỗi lần đặt!', 'warning'); return; }
    APP.selectedSeats.push(ghe);
  }
  renderSeatMap(APP.selectedSuat.ma_suat);
}

/** Cập nhật tóm tắt đơn hàng trong bước chọn ghế */
function updateSeatOrderSummary() {
  const summary = document.getElementById('seatOrderSummary');
  if (!summary) return;
  const loaiGhes = DB.get('loai_ghes');
  const lines = APP.selectedSeats.map(g => {
    const loai = loaiGhes.find(l => l.ma === g.ma_loai_ghe);
    const gia = tinhGiaVe(APP.selectedSuat.ma_suat, g.ma_loai_ghe);
    return `<div class="order-row"><span>${g.hang}${g.so} (${loai ? loai.ten : ''})</span><span>${formatMoney(gia)}</span></div>`;
  }).join('');
  const total = APP.selectedSeats.reduce((sum, g) => sum + tinhGiaVe(APP.selectedSuat.ma_suat, g.ma_loai_ghe), 0);
  summary.innerHTML = APP.selectedSeats.length === 0
    ? '<p class="text-muted text-center">Chưa chọn ghế nào</p>'
    : `${lines}<div class="order-row"><strong>Tạm tính:</strong><strong class="text-primary">${formatMoney(total)}</strong></div>`;
}

/** Tiếp tục sang bước chọn combo */
function proceedToCombo() {
  if (APP.selectedSeats.length === 0) { showToast('Vui lòng chọn ít nhất 1 ghế!', 'warning'); return; }
  renderComboSelection();
  closeModal('modalSeatSelect');
  openModal('modalComboPromo');
}

/** Render chọn combo */
function renderComboSelection() {
  const combos = DB.get('combos').filter(c => c.trang_thai === 'DangBan');
  const loaiGhes = DB.get('loai_ghes');
  const seatTotal = APP.selectedSeats.reduce((sum, g) => sum + tinhGiaVe(APP.selectedSuat.ma_suat, g.ma_loai_ghe), 0);

  document.getElementById('comboList').innerHTML = combos.map(c => `
    <div class="d-flex align-center justify-between p-2" style="border:1px solid var(--border);border-radius:8px;margin-bottom:10px">
      <div>
        <div style="font-weight:600">🍿 ${c.ten_combo}</div>
        <div style="font-size:0.8rem;color:var(--text-muted)">${c.mo_ta}</div>
        <div style="color:var(--secondary);font-weight:700">${formatMoney(c.gia)}</div>
      </div>
      <div class="d-flex align-center gap-1">
        <button class="btn btn-outline btn-sm" onclick="changeCombo(${c.ma_combo}, -1)">−</button>
        <span id="comboQty${c.ma_combo}" style="min-width:24px;text-align:center">${APP.selectedCombos[c.ma_combo] || 0}</span>
        <button class="btn btn-primary btn-sm" onclick="changeCombo(${c.ma_combo}, 1)">+</button>
      </div>
    </div>
  `).join('');
  updateComboSummary(seatTotal);
}

function changeCombo(maCombo, delta) {
  const current = APP.selectedCombos[maCombo] || 0;
  const next = Math.max(0, current + delta);
  if (next === 0) delete APP.selectedCombos[maCombo];
  else APP.selectedCombos[maCombo] = next;
  document.getElementById('comboQty' + maCombo).textContent = next;
  const seatTotal = APP.selectedSeats.reduce((sum, g) => sum + tinhGiaVe(APP.selectedSuat.ma_suat, g.ma_loai_ghe), 0);
  updateComboSummary(seatTotal);
}

function updateComboSummary(seatTotal) {
  const combos = DB.get('combos');
  let comboTotal = 0;
  Object.entries(APP.selectedCombos).forEach(([mc, qty]) => {
    const c = combos.find(c => c.ma_combo === Number(mc));
    if (c) comboTotal += c.gia * qty;
  });
  document.getElementById('comboSubtotal').textContent = formatMoney(seatTotal + comboTotal);
}

/** Áp dụng mã khuyến mãi */
function applyPromo() {
  const code = document.getElementById('promoCode').value.trim().toUpperCase();
  if (!code) { showToast('Nhập mã khuyến mãi!', 'warning'); return; }
  const kms = DB.get('khuyen_mais');
  const km = kms.find(k => k.ma_code === code && k.trang_thai === 'HoatDong');
  if (!km) { showToast('Mã không tồn tại hoặc đã hết hạn!', 'error'); return; }
  const now = new Date();
  if (new Date(km.ngay_bat_dau) > now || new Date(km.ngay_ket_thuc) < now) {
    showToast('Mã không còn trong thời hạn áp dụng!', 'error'); return;
  }
  if (km.so_luot_toi_da && km.so_luot_da_dung >= km.so_luot_toi_da) {
    showToast('Mã đã hết lượt sử dụng!', 'error'); return;
  }
  // Kiểm tra đối tượng
  if (km.doi_tuong === 'SVTDMU' && (!APP.currentUser || APP.currentUser.doi_tuong !== 'SVTDMU')) {
    showToast('Mã này chỉ dành cho sinh viên TDMU!', 'error'); return;
  }
  APP.appliedPromo = km;
  showToast(`Áp dụng mã "${km.ma_code}" thành công! 🎉`, 'success');
  document.getElementById('promoStatus').innerHTML = `<div class="badge badge-success">✅ ${km.ten_km} - Giảm ${km.loai_giam === 'PhanTram' ? km.gia_tri + '%' : formatMoney(km.gia_tri)}</div>`;
  const seatTotal = APP.selectedSeats.reduce((sum, g) => sum + tinhGiaVe(APP.selectedSuat.ma_suat, g.ma_loai_ghe), 0);
  updateComboSummary(seatTotal);
}

/** Tiếp tục sang bước thanh toán */
function proceedToPayment() {
  renderPaymentSummary();
  closeModal('modalComboPromo');
  openModal('modalPayment');
}

/** Render tóm tắt thanh toán */
function renderPaymentSummary() {
  const phim = APP.selectedPhim;
  const suat = APP.selectedSuat;
  const combos = DB.get('combos');
  const loaiGhes = DB.get('loai_ghes');
  const phong = DB.get('phong_chieus').find(p => p.ma_phong === suat.ma_phong);

  let tongVe = APP.selectedSeats.reduce((sum, g) => sum + tinhGiaVe(suat.ma_suat, g.ma_loai_ghe), 0);
  let tongCombo = 0;
  Object.entries(APP.selectedCombos).forEach(([mc, qty]) => {
    const c = combos.find(c => c.ma_combo === Number(mc));
    if (c) tongCombo += c.gia * qty;
  });
  const tongGoc = tongVe + tongCombo;
  let tienGiam = 0;
  if (APP.appliedPromo) {
    const km = APP.appliedPromo;
    tienGiam = km.loai_giam === 'PhanTram' ? Math.round(tongGoc * km.gia_tri / 100) : km.gia_tri;
    tienGiam = Math.min(tienGiam, tongGoc);
  }
  const tongThanhToan = tongGoc - tienGiam;

  document.getElementById('paymentSummary').innerHTML = `
    <div class="order-summary">
      <div class="order-row" style="font-weight:700;font-size:1rem">${phim.ten_phim}</div>
      <div class="order-row"><span>📅 Suất chiếu</span><span>${formatTime(suat.gio_bat_dau)} - ${formatDate(suat.gio_bat_dau)}</span></div>
      <div class="order-row"><span>🏛 Phòng</span><span>${phong ? phong.ten_phong : ''}</span></div>
      <div class="order-row"><span>💺 Ghế đã chọn</span>
        <span>${APP.selectedSeats.map(g => `${g.hang}${g.so}`).join(', ')}</span>
      </div>
      ${APP.selectedSeats.map(g => {
        const loai = loaiGhes.find(l => l.ma === g.ma_loai_ghe);
        return `<div class="order-row" style="font-size:0.85rem"><span style="color:var(--text-muted)">&nbsp;&nbsp;${g.hang}${g.so} (${loai ? loai.ten : ''})</span><span>${formatMoney(tinhGiaVe(suat.ma_suat, g.ma_loai_ghe))}</span></div>`;
      }).join('')}
      ${tongCombo > 0 ? `<div class="order-row"><span>🍿 Combo</span><span>${formatMoney(tongCombo)}</span></div>` : ''}
      ${tienGiam > 0 ? `<div class="order-row" style="color:var(--success)"><span>🏷 Khuyến mãi (${APP.appliedPromo.ma_code})</span><span>-${formatMoney(tienGiam)}</span></div>` : ''}
      <div class="order-row" style="padding-top:12px;margin-top:4px;border-top:2px solid var(--border)">
        <strong class="order-total">💳 TỔNG THANH TOÁN</strong>
        <strong class="order-total" style="font-size:1.4rem">${formatMoney(tongThanhToan)}</strong>
      </div>
    </div>
  `;
  // Lưu tạm vào APP để dùng khi xác nhận
  APP._paymentData = { tongGoc, tienGiam, tongThanhToan };
}

/** Xác nhận thanh toán (mô phỏng) */
async function confirmPayment() {
  const phuongThuc = document.querySelector('input[name="paymentMethod"]:checked');
  if (!phuongThuc) { showToast('Vui lòng chọn phương thức thanh toán!', 'warning'); return; }

  showLoading(true);
  await simulateDelay(1500); // Mô phỏng gọi API cổng thanh toán

  // Tạo đơn đặt vé
  const dons = DB.get('don_dat_ves');
  const maxDon = dons.length > 0 ? Math.max(...dons.map(d => d.ma_don)) : 0;
  const maKH = APP.currentUser.ma_tk; // Giả định ma_kh = ma_tk cho đơn giản

  const don = {
    ma_don: maxDon + 1,
    ma_code_don: genCode('DDV'),
    ma_kh: maKH,
    ma_nv: null,
    ma_suat: APP.selectedSuat.ma_suat,
    ma_km: APP.appliedPromo ? APP.appliedPromo.ma_km : null,
    kenh_ban: 'Online',
    tong_tien_goc: APP._paymentData.tongGoc,
    tien_giam: APP._paymentData.tienGiam,
    tong_tien: APP._paymentData.tongThanhToan,
    trang_thai: 'DaTT',
    ngay_tao: new Date().toISOString(),
    han_giu_den: null,
    // Thêm thông tin phim/phòng để hiển thị
    _ten_phim: APP.selectedPhim.ten_phim,
    _poster: APP.selectedPhim.poster_url,
    _gio_bat_dau: APP.selectedSuat.gio_bat_dau,
    _ho_ten: APP.currentUser.ho_ten
  };
  dons.push(don);
  DB.set('don_dat_ves', dons);

  // Tạo các vé
  const ves = DB.get('ves');
  const maxVe = ves.length > 0 ? Math.max(...ves.map(v => v.ma_ve)) : 0;
  APP.selectedSeats.forEach((g, i) => {
    ves.push({
      ma_ve: maxVe + i + 1,
      ma_don: don.ma_don,
      ma_suat: APP.selectedSuat.ma_suat,
      ma_ghe: g.ma_ghe,
      hang: g.hang,
      so: g.so,
      ma_loai_ghe: g.ma_loai_ghe,
      gia_ve: tinhGiaVe(APP.selectedSuat.ma_suat, g.ma_loai_ghe),
      ma_qr: genQR(),
      trang_thai: 'ChuaDung'
    });
  });
  DB.set('ves', ves);

  // Ghi thanh toán
  const tts = DB.get('thanh_toans');
  const maxTT = tts.length > 0 ? Math.max(...tts.map(t => t.ma_tt)) : 0;
  tts.push({
    ma_tt: maxTT + 1,
    ma_don: don.ma_don,
    loai: 'MuaVe',
    phuong_thuc: phuongThuc.value,
    so_tien: APP._paymentData.tongThanhToan,
    ma_gd_cong: genCode('GD'),
    trang_thai: 'ThanhCong',
    thoi_diem: new Date().toISOString()
  });
  DB.set('thanh_toans', tts);

  showLoading(false);
  closeModal('modalPayment');
  APP.currentDon = don;
  renderTicketSuccess(don);
  openModal('modalTicketSuccess');
  showToast('🎉 Đặt vé thành công!', 'success');
}

/** Hiển thị vé thành công */
function renderTicketSuccess(don) {
  const ves = DB.get('ves').filter(v => v.ma_don === don.ma_don);
  const phong = DB.get('phong_chieus').find(p => p.ma_phong === APP.selectedSuat.ma_phong);

  document.getElementById('ticketSuccessContent').innerHTML = `
    <div class="text-center mb-3">
      <div style="font-size:4rem">🎉</div>
      <h3 class="text-success">Đặt vé thành công!</h3>
      <p class="text-muted">Mã đơn: <strong class="text-primary">${don.ma_code_don}</strong></p>
    </div>
    <div class="ticket mb-2">
      <div class="d-flex justify-between align-center mb-2">
        <span class="ticket-status status-paid">✅ Đã thanh toán</span>
        <span class="text-muted" style="font-size:0.8rem">${formatDateTime(don.ngay_tao)}</span>
      </div>
      <div style="font-size:1.1rem;font-weight:700;margin-bottom:8px">${APP.selectedPhim.ten_phim}</div>
      <div class="d-flex gap-2 flex-wrap mb-2">
        <span>📅 ${formatDate(APP.selectedSuat.gio_bat_dau)}</span>
        <span>⏰ ${formatTime(APP.selectedSuat.gio_bat_dau)}</span>
        <span>🏛 ${phong ? phong.ten_phong : ''}</span>
      </div>
      <div class="mb-2">💺 Ghế: <strong>${ves.map(v => `${v.hang}${v.so}`).join(', ')}</strong></div>
      <div class="d-flex justify-between">
        <span>💳 Tổng thanh toán:</span>
        <strong class="text-primary">${formatMoney(don.tong_tien)}</strong>
      </div>
    </div>
    <div class="text-center">
      <div style="background:white;display:inline-block;padding:16px;border-radius:12px;margin-bottom:12px">
        <div style="font-size:4rem">📱</div>
        <div style="color:#000;font-size:0.85rem;font-weight:700">Mã QR Vé của bạn</div>
        ${ves.map(v => `<div style="color:#000;font-size:0.75rem">${v.ma_qr}</div>`).join('')}
      </div>
      <p class="text-muted" style="font-size:0.85rem">Xuất trình mã QR khi vào phòng chiếu</p>
    </div>
    <div class="d-flex gap-2 mt-2">
      <button class="btn btn-outline btn-block" onclick="closeModal('modalTicketSuccess');navigate('my-tickets')">📋 Xem vé của tôi</button>
    </div>
  `;
}

// ============================================================
// 9. LỊCH SỬ ĐẶT VÉ & HỦY VÉ (UC13, UC14)
// ============================================================

function renderMyTickets() {
  if (!APP.currentUser) { document.getElementById('myTicketsContent').innerHTML = '<p class="text-center text-muted">Vui lòng đăng nhập để xem vé của bạn</p>'; return; }
  const dons = DB.get('don_dat_ves').filter(d => d.ma_kh === APP.currentUser.ma_tk).sort((a,b) => new Date(b.ngay_tao) - new Date(a.ngay_tao));

  if (dons.length === 0) {
    document.getElementById('myTicketsContent').innerHTML = `<div class="text-center p-3"><div style="font-size:4rem">🎬</div><p class="text-muted">Bạn chưa có vé nào. Hãy đặt vé ngay!</p><button class="btn btn-primary" onclick="navigate('movies')">Khám phá phim</button></div>`;
    return;
  }

  document.getElementById('myTicketsContent').innerHTML = dons.map(don => {
    const ves = DB.get('ves').filter(v => v.ma_don === don.ma_don);
    const statusClass = { 'DaTT': 'status-paid', 'DaHuy': 'status-cancelled', 'ChoTT': 'status-pending' }[don.trang_thai] || 'status-pending';
    const statusLabel = { 'DaTT': '✅ Đã thanh toán', 'DaHuy': '❌ Đã hủy', 'ChoTT': '⏳ Chờ TT' }[don.trang_thai] || don.trang_thai;
    const canCancel = don.trang_thai === 'DaTT' && new Date(don._gio_bat_dau) > new Date(Date.now() + 2 * 3600000);

    return `
      <div class="ticket mb-3">
        <div class="d-flex justify-between align-center mb-2">
          <span class="ticket-status ${statusClass}">${statusLabel}</span>
          <span class="text-muted" style="font-size:0.8rem">${don.ma_code_don}</span>
        </div>
        <div style="font-size:1.1rem;font-weight:700;margin-bottom:6px">${don._ten_phim || 'Phim'}</div>
        <div class="d-flex gap-2 flex-wrap mb-2" style="font-size:0.88rem;color:var(--text-muted)">
          <span>📅 ${don._gio_bat_dau ? formatDate(don._gio_bat_dau) : ''}</span>
          <span>⏰ ${don._gio_bat_dau ? formatTime(don._gio_bat_dau) : ''}</span>
        </div>
        <div class="mb-2" style="font-size:0.9rem">💺 Ghế: <strong>${ves.map(v => `${v.hang||''}${v.so||''}`).join(', ') || 'N/A'}</strong></div>
        <div class="d-flex justify-between align-center">
          <strong class="text-primary">${formatMoney(don.tong_tien)}</strong>
          <div class="d-flex gap-1">
            ${don.trang_thai === 'DaTT' ? `<button class="btn btn-outline btn-sm" onclick="showVeQR(${don.ma_don})">🎫 Xem vé</button>` : ''}
            ${canCancel ? `<button class="btn btn-danger btn-sm" onclick="cancelTicket(${don.ma_don})">❌ Hủy vé</button>` : ''}
          </div>
        </div>
      </div>
    `;
  }).join('');
}

function showVeQR(maDon) {
  const ves = DB.get('ves').filter(v => v.ma_don === maDon);
  const don = DB.get('don_dat_ves').find(d => d.ma_don === maDon);
  document.getElementById('qrContent').innerHTML = `
    <div style="text-align:center">
      <div style="font-size:1.1rem;font-weight:700;margin-bottom:16px">${don._ten_phim || ''}</div>
      <div style="color:var(--text-muted);margin-bottom:16px">${don._gio_bat_dau ? formatDate(don._gio_bat_dau) + ' | ' + formatTime(don._gio_bat_dau) : ''}</div>
      ${ves.map(v => `
        <div style="background:white;display:inline-block;padding:20px;border-radius:12px;margin:8px">
          <div style="font-size:5rem">📱</div>
          <div style="color:#000;font-weight:700;font-size:0.9rem">Ghế ${v.hang||''}${v.so||''}</div>
          <div style="color:#666;font-size:0.7rem;margin-top:4px;word-break:break-all;max-width:160px">${v.ma_qr}</div>
        </div>
      `).join('')}
    </div>
  `;
  openModal('modalQR');
}

async function cancelTicket(maDon) {
  if (!confirm('Bạn chắc chắn muốn hủy vé này? Tiền sẽ được hoàn trong 3-5 ngày làm việc.')) return;
  showLoading(true);
  await simulateDelay(800);
  DB.update('don_dat_ves', d => d.ma_don === maDon, { trang_thai: 'DaHuy' });
  const ves = DB.get('ves');
  ves.filter(v => v.ma_don === maDon).forEach(v => {
    DB.update('ves', ve => ve.ma_ve === v.ma_ve, { trang_thai: 'DaHuy' });
  });
  showLoading(false);
  showToast('Hủy vé thành công! Tiền sẽ được hoàn trong 3-5 ngày.', 'success');
  renderMyTickets();
}

// ============================================================
// 10. GIAO DIỆN NHÂN VIÊN - UC15, UC16, UC17
// ============================================================

function renderStaffInterface() {
  if (!APP.currentUser || APP.currentUser.vai_tro !== 'NhanVien') return;
  const isChecker = APP.currentUser.chuc_vu && APP.currentUser.chuc_vu.includes('soát');
  document.getElementById('staffRoleBadge').textContent = isChecker ? '🎫 Nhân viên soát vé' : '🎟 Nhân viên bán vé';
  document.getElementById('staffRoleBadge').className = `staff-role-badge ${isChecker ? 'role-ticket-checker' : 'role-cashier'}`;
  document.getElementById('staffSellSection').style.display = isChecker ? 'none' : '';
  document.getElementById('staffScanSection').style.display = isChecker ? '' : 'none';
  renderStaffShowtimes();
  renderStaffOrderSearch();
}

function renderStaffShowtimes() {
  const suats = DB.get('suat_chieus').filter(s => s.trang_thai !== 'DaChieu');
  const phims = DB.get('phims');
  const phongs = DB.get('phong_chieus');
  const sel = document.getElementById('staffSuatSelect');
  if (!sel) return;
  sel.innerHTML = '<option value="">-- Chọn suất chiếu --</option>' +
    suats.map(s => {
      const phim = phims.find(p => p.ma_phim === s.ma_phim);
      const phong = phongs.find(p => p.ma_phong === s.ma_phong);
      return `<option value="${s.ma_suat}">${phim ? phim.ten_phim : ''} | ${formatTime(s.gio_bat_dau)} | ${phong ? phong.ten_phong : ''}</option>`;
    }).join('');
  // Cũng cho soát vé
  const selScan = document.getElementById('staffScanSuatSelect');
  if (selScan) selScan.innerHTML = sel.innerHTML;
}

function staffSelectSuat() {
  const maSuat = Number(document.getElementById('staffSuatSelect').value);
  if (!maSuat) return;
  APP.selectedSuat = DB.get('suat_chieus').find(s => s.ma_suat === maSuat);
  APP.selectedPhim = DB.get('phims').find(p => p.ma_phim === APP.selectedSuat.ma_phim);
  APP.selectedSeats = [];
  renderSeatMapStaff(maSuat);
}

function renderSeatMapStaff(maSuat) {
  const suat = DB.get('suat_chieus').find(s => s.ma_suat === maSuat);
  if (!suat) return;
  const phong = DB.get('phong_chieus').find(p => p.ma_phong === suat.ma_phong);
  const ves = DB.get('ves').filter(v => v.ma_suat === maSuat && v.trang_thai !== 'DaHuy');

  const tatCaGhe = generateSeats(phong);
  const loaiGhes = DB.get('loai_ghes');

  const rows = {};
  tatCaGhe.forEach(g => {
    if (!rows[g.hang]) rows[g.hang] = [];
    rows[g.hang].push(g);
  });

  let html = `<div class="screen"></div><div class="screen-label">── MÀN HÌNH ──</div>`;
  Object.entries(rows).sort().forEach(([hang, ghes]) => {
    html += `<div class="seat-row"><div class="row-label">${hang}</div>`;
    ghes.forEach(g => {
      const loai = loaiGhes.find(l => l.ma === g.ma_loai_ghe);
      const isSold = ves.find(v => v.ma_ghe === g.ma_ghe);
      const isSelected = APP.selectedSeats.some(s => s.ma_ghe === g.ma_ghe);
      let cls = 'seat';
      if (loai && loai.ma === 2) cls += ' vip';
      if (loai && loai.ma === 3) cls += ' double';
      if (isSold) cls += ' booked';
      else if (isSelected) cls += ' selected';
      else cls += ' empty';
      html += `<button class="${cls}" ${isSold ? 'disabled' : ''} onclick="staffToggleSeat(${JSON.stringify(g).replace(/"/g,"'")})"
        title="${hang}${g.so} - ${loai ? loai.ten : ''}">${hang}${g.so}</button>`;
    });
    html += '</div>';
  });
  html += `<div class="seat-legend">
    <div class="legend-item"><div class="legend-box" style="background:var(--seat-empty)"></div> Trống</div>
    <div class="legend-item"><div class="legend-box" style="background:var(--seat-booked)"></div> Đã bán</div>
    <div class="legend-item"><div class="legend-box" style="background:var(--seat-selected)"></div> Đang chọn</div>
  </div>`;
  document.getElementById('staffSeatMap').innerHTML = html;
  updateStaffOrderSummary();
}

function staffToggleSeat(ghe) {
  if (typeof ghe === 'string') ghe = JSON.parse(ghe.replace(/'/g, '"'));
  const idx = APP.selectedSeats.findIndex(s => s.ma_ghe === ghe.ma_ghe);
  if (idx !== -1) APP.selectedSeats.splice(idx, 1);
  else APP.selectedSeats.push(ghe);
  renderSeatMapStaff(APP.selectedSuat.ma_suat);
}

function updateStaffOrderSummary() {
  const loaiGhes = DB.get('loai_ghes');
  let total = 0;
  const lines = APP.selectedSeats.map(g => {
    const loai = loaiGhes.find(l => l.ma === g.ma_loai_ghe);
    const gia = tinhGiaVe(APP.selectedSuat.ma_suat, g.ma_loai_ghe);
    total += gia;
    return `<div class="order-row"><span>${g.hang}${g.so} (${loai ? loai.ten : ''})</span><span>${formatMoney(gia)}</span></div>`;
  }).join('');
  const el = document.getElementById('staffOrderSummary');
  if (el) el.innerHTML = lines + (total > 0 ? `<div class="order-row"><strong>Tổng:</strong><strong class="text-primary">${formatMoney(total)}</strong></div>` : '');
}

/** Bán vé tại quầy */
async function staffSellTickets() {
  if (!APP.selectedSuat || APP.selectedSeats.length === 0) { showToast('Chọn suất chiếu và ghế trước!', 'warning'); return; }
  const sdtKH = document.getElementById('staffCustomerSDT').value.trim();
  showLoading(true);
  await simulateDelay(800);

  const dons = DB.get('don_dat_ves');
  const maxDon = dons.length > 0 ? Math.max(...dons.map(d => d.ma_don)) : 0;
  const phuongThuc = document.getElementById('staffPayMethod').value;

  let maKH = null, tenKH = sdtKH ? sdtKH : 'Khách tại quầy';
  if (sdtKH) {
    const kh = DB.get('tai_khoans').find(u => u.sdt === sdtKH);
    if (kh) { maKH = kh.ma_tk; tenKH = kh.ho_ten; }
  }

  const tongTien = APP.selectedSeats.reduce((sum, g) => sum + tinhGiaVe(APP.selectedSuat.ma_suat, g.ma_loai_ghe), 0);
  const don = {
    ma_don: maxDon + 1, ma_code_don: genCode('QUY'),
    ma_kh: maKH, ma_nv: APP.currentUser.ma_tk,
    ma_suat: APP.selectedSuat.ma_suat, ma_km: null,
    kenh_ban: 'TaiQuay', tong_tien_goc: tongTien, tien_giam: 0, tong_tien: tongTien,
    trang_thai: 'DaTT', ngay_tao: new Date().toISOString(),
    _ten_phim: APP.selectedPhim ? APP.selectedPhim.ten_phim : '',
    _gio_bat_dau: APP.selectedSuat.gio_bat_dau,
    _ho_ten: tenKH
  };
  dons.push(don); DB.set('don_dat_ves', dons);

  const ves = DB.get('ves');
  const maxVe = ves.length > 0 ? Math.max(...ves.map(v => v.ma_ve)) : 0;
  APP.selectedSeats.forEach((g, i) => {
    ves.push({ ma_ve: maxVe+i+1, ma_don: don.ma_don, ma_suat: APP.selectedSuat.ma_suat,
      ma_ghe: g.ma_ghe, hang: g.hang, so: g.so, ma_loai_ghe: g.ma_loai_ghe,
      gia_ve: tinhGiaVe(APP.selectedSuat.ma_suat, g.ma_loai_ghe), ma_qr: genQR(), trang_thai: 'ChuaDung' });
  });
  DB.set('ves', ves);

  const tts = DB.get('thanh_toans');
  tts.push({ ma_tt: (tts.length>0?Math.max(...tts.map(t=>t.ma_tt)):0)+1, ma_don: don.ma_don, loai: 'MuaVe', phuong_thuc: phuongThuc, so_tien: tongTien, trang_thai: 'ThanhCong', thoi_diem: new Date().toISOString() });
  DB.set('thanh_toans', tts);

  showLoading(false);
  showToast(`✅ Bán vé thành công! Mã đơn: ${don.ma_code_don}`, 'success');
  APP.selectedSeats = [];
  renderSeatMapStaff(APP.selectedSuat.ma_suat);
  document.getElementById('staffCustomerSDT').value = '';
}

/** Tra cứu vé */
function staffSearchOrders() {
  const keyword = document.getElementById('staffSearchInput').value.trim();
  if (!keyword) { showToast('Nhập mã đơn, SĐT hoặc email!', 'warning'); return; }
  const dons = DB.get('don_dat_ves').filter(d =>
    d.ma_code_don.toLowerCase().includes(keyword.toLowerCase()) ||
    (d._ho_ten && d._ho_ten.toLowerCase().includes(keyword.toLowerCase()))
  );
  const tbl = document.getElementById('staffOrderTable');
  if (dons.length === 0) { tbl.innerHTML = '<tr><td colspan="6" class="text-center text-muted">Không tìm thấy đơn phù hợp</td></tr>'; return; }
  tbl.innerHTML = dons.slice(0, 20).map(d => {
    const ves = DB.get('ves').filter(v => v.ma_don === d.ma_don);
    return `<tr>
      <td>${d.ma_code_don}</td>
      <td>${d._ho_ten || 'Khách'}</td>
      <td>${d._ten_phim || ''}</td>
      <td>${ves.map(v=>`${v.hang||''}${v.so||''}`).join(', ')}</td>
      <td><span class="badge ${d.trang_thai==='DaTT'?'badge-success':d.trang_thai==='DaHuy'?'badge-danger':'badge-warning'}">${d.trang_thai}</span></td>
      <td>${formatMoney(d.tong_tien)}</td>
    </tr>`;
  }).join('');
}

/** Soát vé */
async function staffScanTicket() {
  const maQR = document.getElementById('qrInput').value.trim();
  if (!maQR) { showToast('Nhập mã QR!', 'warning'); return; }
  showLoading(true);
  await simulateDelay(500);
  const ves = DB.get('ves');
  const ve = ves.find(v => v.ma_qr === maQR || v.ma_qr.includes(maQR));
  showLoading(false);
  if (!ve) { document.getElementById('scanResult').innerHTML = `<div class="badge badge-danger" style="font-size:1rem;padding:12px">❌ Vé không tồn tại trong hệ thống!</div>`; return; }
  if (ve.trang_thai === 'DaDung') { document.getElementById('scanResult').innerHTML = `<div class="badge badge-danger" style="font-size:1rem;padding:12px">❌ Vé đã được sử dụng!</div>`; return; }
  if (ve.trang_thai === 'DaHuy') { document.getElementById('scanResult').innerHTML = `<div class="badge badge-danger" style="font-size:1rem;padding:12px">❌ Vé đã bị hủy!</div>`; return; }
  const don = DB.get('don_dat_ves').find(d => d.ma_don === ve.ma_don);
  const suat = DB.get('suat_chieus').find(s => s.ma_suat === ve.ma_suat);
  const phim = suat ? DB.get('phims').find(p => p.ma_phim === suat.ma_phim) : null;

  // Đánh dấu vé đã sử dụng
  DB.update('ves', v => v.ma_ve === ve.ma_ve, { trang_thai: 'DaDung', thoi_diem_soat: new Date().toISOString() });

  document.getElementById('scanResult').innerHTML = `
    <div style="border:2px solid var(--success);border-radius:12px;padding:20px;background:rgba(40,167,69,0.1)">
      <div style="font-size:2rem;text-align:center;margin-bottom:12px">✅ VÉ HỢP LỆ</div>
      <div class="order-row"><span>🎬 Phim:</span><strong>${phim ? phim.ten_phim : ''}</strong></div>
      <div class="order-row"><span>⏰ Suất chiếu:</span><strong>${suat ? formatTime(suat.gio_bat_dau) : ''}</strong></div>
      <div class="order-row"><span>💺 Ghế:</span><strong>${ve.hang}${ve.so}</strong></div>
      <div class="order-row"><span>👤 Khách:</span><strong>${don ? don._ho_ten : ''}</strong></div>
      <div style="text-align:center;margin-top:12px;color:var(--success);font-weight:700">Cho phép vào phòng chiếu ✅</div>
    </div>`;
  showToast('✅ Vé hợp lệ! Cho vào phòng chiếu.', 'success');
}

// ============================================================
// 11. GIAO DIỆN QUẢN LÝ - UC18 đến UC23
// ============================================================

function renderAdminDashboard() {
  if (!APP.currentUser || APP.currentUser.vai_tro !== 'QuanLy') return;
  const dons = DB.get('don_dat_ves');
  const donDaTT = dons.filter(d => d.trang_thai === 'DaTT');
  const tongDoanhThu = donDaTT.reduce((sum, d) => sum + d.tong_tien, 0);
  const ves = DB.get('ves').filter(v => v.trang_thai !== 'DaHuy');
  const khs = DB.get('tai_khoans').filter(u => u.vai_tro === 'KhachHang');
  const phims = DB.get('phims').filter(p => p.trang_thai === 'DangChieu');

  document.getElementById('statRevenue').textContent = formatMoney(tongDoanhThu);
  document.getElementById('statTickets').textContent = ves.length;
  document.getElementById('statCustomers').textContent = khs.length;
  document.getElementById('statMovies').textContent = phims.length;

  // Phim bán chạy
  const phimSales = {};
  dons.filter(d => d.trang_thai === 'DaTT').forEach(d => {
    const phimId = DB.get('suat_chieus').find(s => s.ma_suat === d.ma_suat)?.ma_phim;
    if (phimId) phimSales[phimId] = (phimSales[phimId] || 0) + d.tong_tien;
  });
  const phimList = Object.entries(phimSales).map(([id, rev]) => ({
    phim: DB.get('phims').find(p => p.ma_phim === Number(id)),
    rev
  })).sort((a, b) => b.rev - a.rev);

  document.getElementById('topFilmsTable').innerHTML = phimList.length > 0 ? phimList.slice(0, 5).map(item => `
    <tr>
      <td>${item.phim ? item.phim.ten_phim : '?'}</td>
      <td>${item.phim ? item.phim.trang_thai : ''}</td>
      <td class="text-primary fw-bold">${formatMoney(item.rev)}</td>
    </tr>`).join('') : '<tr><td colspan="3" class="text-center text-muted">Chưa có dữ liệu</td></tr>';

  // Đơn gần nhất
  document.getElementById('recentOrders').innerHTML = dons.slice(-8).reverse().map(d => `
    <tr>
      <td>${d.ma_code_don}</td>
      <td>${d._ho_ten || 'Khách'}</td>
      <td>${d._ten_phim || ''}</td>
      <td><span class="badge ${d.trang_thai==='DaTT'?'badge-success':d.trang_thai==='DaHuy'?'badge-danger':'badge-warning'}">${d.trang_thai}</span></td>
      <td>${formatMoney(d.tong_tien)}</td>
      <td>${d.kenh_ban}</td>
    </tr>`).join('') || '<tr><td colspan="6" class="text-center text-muted">Chưa có đơn nào</td></tr>';
}

/** Hiển thị mục quản lý */
function showAdminSection(section) {
  APP.adminSection = section;
  document.querySelectorAll('.sidebar-nav-item').forEach(el => el.classList.remove('active'));
  document.querySelectorAll('.admin-section').forEach(el => el.classList.add('hidden'));
  const btn = document.querySelector(`.sidebar-nav-item[data-section="${section}"]`);
  if (btn) btn.classList.add('active');
  const sec = document.getElementById('admin-' + section);
  if (sec) sec.classList.remove('hidden');

  switch (section) {
    case 'dashboard': renderAdminDashboard(); break;
    case 'films': renderAdminFilms(); break;
    case 'showtimes': renderAdminShowtimes(); break;
    case 'rooms': renderAdminRooms(); break;
    case 'pricing': renderAdminPricing(); break;
    case 'staff': renderAdminStaff(); break;
    case 'orders': renderAdminOrders(); break;
    case 'report': renderAdminReport(); break;
  }
}

/** Quản lý phim - UC18 */
function renderAdminFilms() {
  const phims = DB.get('phims');
  const tbl = document.getElementById('adminFilmsTable');
  tbl.innerHTML = phims.map(p => `<tr>
    <td>${p.ma_phim}</td>
    <td><div style="font-weight:600">${p.ten_phim}</div><div class="text-muted" style="font-size:0.8rem">${p.dao_dien}</div></td>
    <td>${p.thoi_luong} phút</td>
    <td><span class="badge ${p.do_tuoi==='P'?'badge-success':'badge-warning'}">${p.do_tuoi}</span></td>
    <td><span class="badge ${p.trang_thai==='DangChieu'?'badge-success':'badge-info'}">${p.trang_thai}</span></td>
    <td>${formatDate(p.ngay_khoi_chieu)}</td>
    <td>
      <button class="btn btn-outline btn-sm" onclick="editFilm(${p.ma_phim})">✏️</button>
      <button class="btn btn-${p.trang_thai==='NgungChieu'?'success':'danger'} btn-sm" onclick="toggleFilmStatus(${p.ma_phim})">
        ${p.trang_thai==='NgungChieu'?'▶️':'⏹'}
      </button>
    </td>
  </tr>`).join('');
}

function openAddFilm() {
  document.getElementById('filmFormTitle').textContent = 'Thêm phim mới';
  document.getElementById('filmForm').reset();
  document.getElementById('filmFormId').value = '';
  openModal('modalFilmForm');
}

function editFilm(maPhim) {
  const p = DB.get('phims').find(f => f.ma_phim === maPhim);
  if (!p) return;
  document.getElementById('filmFormTitle').textContent = 'Chỉnh sửa phim';
  document.getElementById('filmFormId').value = p.ma_phim;
  document.getElementById('ff_tenPhim').value = p.ten_phim;
  document.getElementById('ff_thoiLuong').value = p.thoi_luong;
  document.getElementById('ff_doTuoi').value = p.do_tuoi;
  document.getElementById('ff_ngonNgu').value = p.ngon_ngu;
  document.getElementById('ff_daoDien').value = p.dao_dien;
  document.getElementById('ff_dienVien').value = p.dien_vien;
  document.getElementById('ff_moTa').value = p.mo_ta;
  document.getElementById('ff_posterUrl').value = p.poster_url;
  document.getElementById('ff_trailerUrl').value = p.trailer_url;
  document.getElementById('ff_ngayKhoiChieu').value = p.ngay_khoi_chieu;
  document.getElementById('ff_trangThai').value = p.trang_thai;
  openModal('modalFilmForm');
}

async function saveFilm() {
  const id = document.getElementById('filmFormId').value;
  const data = {
    ten_phim: document.getElementById('ff_tenPhim').value,
    thoi_luong: Number(document.getElementById('ff_thoiLuong').value),
    do_tuoi: document.getElementById('ff_doTuoi').value,
    ngon_ngu: document.getElementById('ff_ngonNgu').value,
    dao_dien: document.getElementById('ff_daoDien').value,
    dien_vien: document.getElementById('ff_dienVien').value,
    mo_ta: document.getElementById('ff_moTa').value,
    poster_url: document.getElementById('ff_posterUrl').value,
    trailer_url: document.getElementById('ff_trailerUrl').value,
    ngay_khoi_chieu: document.getElementById('ff_ngayKhoiChieu').value,
    trang_thai: document.getElementById('ff_trangThai').value,
    the_loais: []
  };
  if (!data.ten_phim || !data.thoi_luong) { showToast('Nhập đầy đủ thông tin bắt buộc!', 'warning'); return; }
  showLoading(true); await simulateDelay(500);
  if (id) {
    DB.update('phims', p => p.ma_phim === Number(id), data);
    showToast('Cập nhật phim thành công!', 'success');
  } else {
    const phims = DB.get('phims');
    const newId = Math.max(...phims.map(p => p.ma_phim)) + 1;
    phims.push({ ma_phim: newId, ...data });
    DB.set('phims', phims);
    showToast('Thêm phim mới thành công!', 'success');
  }
  showLoading(false);
  closeModal('modalFilmForm');
  renderAdminFilms();
}

function toggleFilmStatus(maPhim) {
  const phim = DB.get('phims').find(p => p.ma_phim === maPhim);
  if (!phim) return;
  const newStatus = phim.trang_thai === 'NgungChieu' ? 'DangChieu' : 'NgungChieu';
  DB.update('phims', p => p.ma_phim === maPhim, { trang_thai: newStatus });
  showToast(`Phim "${phim.ten_phim}" đã ${newStatus === 'NgungChieu' ? 'ngừng chiếu' : 'chiếu lại'}!`, 'info');
  renderAdminFilms();
}

/** Quản lý suất chiếu - UC20 */
function renderAdminShowtimes() {
  const suats = DB.get('suat_chieus');
  const phims = DB.get('phims');
  const phongs = DB.get('phong_chieus');
  document.getElementById('adminShowtimesTable').innerHTML = suats.map(s => {
    const phim = phims.find(p => p.ma_phim === s.ma_phim);
    const phong = phongs.find(p => p.ma_phong === s.ma_phong);
    return `<tr>
      <td>${s.ma_suat}</td>
      <td>${phim ? phim.ten_phim : '?'}</td>
      <td>${phong ? phong.ten_phong : '?'}</td>
      <td>${formatDateTime(s.gio_bat_dau)}</td>
      <td>${formatTime(s.gio_ket_thuc)}</td>
      <td><span class="badge badge-info">${s.trang_thai}</span></td>
      <td>
        <button class="btn btn-outline btn-sm" onclick="editShowtime(${s.ma_suat})">✏️</button>
        <button class="btn btn-danger btn-sm" onclick="deleteShowtime(${s.ma_suat})">🗑</button>
      </td>
    </tr>`;
  }).join('') || '<tr><td colspan="7" class="text-center text-muted">Chưa có suất chiếu</td></tr>';

  // Populate selects
  const phimSel = document.getElementById('st_maPhim');
  const phongSel = document.getElementById('st_maPhong');
  if (phimSel) phimSel.innerHTML = '<option value="">-- Chọn phim --</option>' + phims.map(p => `<option value="${p.ma_phim}">${p.ten_phim}</option>`).join('');
  if (phongSel) phongSel.innerHTML = '<option value="">-- Chọn phòng --</option>' + phongs.map(p => `<option value="${p.ma_phong}">${p.ten_phong}</option>`).join('');
}

async function saveShowtime() {
  const maPhim = document.getElementById('st_maPhim').value;
  const maPhong = document.getElementById('st_maPhong').value;
  const gioBD = document.getElementById('st_gioBatDau').value;
  if (!maPhim || !maPhong || !gioBD) { showToast('Nhập đầy đủ thông tin!', 'warning'); return; }
  const phim = DB.get('phims').find(p => p.ma_phim === Number(maPhim));
  const gioKT = new Date(new Date(gioBD).getTime() + phim.thoi_luong * 60000).toISOString().slice(0, 16);
  showLoading(true); await simulateDelay(500);
  const suats = DB.get('suat_chieus');
  const newId = suats.length > 0 ? Math.max(...suats.map(s => s.ma_suat)) + 1 : 1;
  suats.push({ ma_suat: newId, ma_phim: Number(maPhim), ma_phong: Number(maPhong), ma_bang_gia: 1, gio_bat_dau: gioBD, gio_ket_thuc: gioKT, trang_thai: 'SapChieu' });
  DB.set('suat_chieus', suats);
  showLoading(false);
  showToast('Thêm suất chiếu thành công!', 'success');
  renderAdminShowtimes();
  closeModal('modalShowtimeForm');
}

function deleteShowtime(maSuat) {
  if (!confirm('Xóa suất chiếu này?')) return;
  const suats = DB.get('suat_chieus').filter(s => s.ma_suat !== maSuat);
  DB.set('suat_chieus', suats);
  showToast('Đã xóa suất chiếu!', 'info');
  renderAdminShowtimes();
}

/** Quản lý phòng chiếu - UC19 */
function renderAdminRooms() {
  const phongs = DB.get('phong_chieus');
  const raps = DB.get('raps');
  document.getElementById('adminRoomsTable').innerHTML = phongs.map(p => {
    const rap = raps.find(r => r.ma_rap === p.ma_rap);
    return `<tr>
      <td>${p.ma_phong}</td>
      <td>${p.ten_phong}</td>
      <td>${rap ? rap.ten_rap : '?'}</td>
      <td>${(p.so_hang || 0) * (p.so_ghe_moi_hang || 0)} ghế (${p.so_hang}x${p.so_ghe_moi_hang})</td>
      <td><span class="badge badge-success">${p.trang_thai}</span></td>
      <td>
        <button class="btn btn-outline btn-sm" onclick="editRoom(${p.ma_phong})">✏️</button>
      </td>
    </tr>`;
  }).join('');
}

/** Quản lý giá vé - UC21 */
function renderAdminPricing() {
  const kms = DB.get('khuyen_mais');
  const combos = DB.get('combos');
  document.getElementById('adminPromoTable').innerHTML = kms.map(k => `<tr>
    <td><strong>${k.ma_code}</strong></td>
    <td>${k.ten_km}</td>
    <td>${k.loai_giam === 'PhanTram' ? k.gia_tri + '%' : formatMoney(k.gia_tri)}</td>
    <td>${formatDate(k.ngay_bat_dau)} → ${formatDate(k.ngay_ket_thuc)}</td>
    <td>${k.doi_tuong_ap_dung}</td>
    <td>${k.so_luot_da_dung}/${k.so_luot_toi_da || '∞'}</td>
    <td><span class="badge badge-success">${k.trang_thai}</span></td>
    <td><button class="btn btn-danger btn-sm" onclick="deletePromo(${k.ma_km})">🗑</button></td>
  </tr>`).join('') || '<tr><td colspan="8" class="text-center text-muted">Chưa có khuyến mãi</td></tr>';

  document.getElementById('adminComboTable').innerHTML = combos.map(c => `<tr>
    <td>${c.ten_combo}</td>
    <td style="font-size:0.85rem">${c.mo_ta}</td>
    <td class="text-primary fw-bold">${formatMoney(c.gia)}</td>
    <td><span class="badge ${c.trang_thai==='DangBan'?'badge-success':'badge-muted'}">${c.trang_thai}</span></td>
    <td>
      <button class="btn btn-outline btn-sm" onclick="toggleCombo(${c.ma_combo})">${c.trang_thai==='DangBan'?'⏹ Dừng':'▶️ Bán'}</button>
    </td>
  </tr>`).join('');
}

function deletePromo(maKm) {
  if (!confirm('Xóa khuyến mãi này?')) return;
  const kms = DB.get('khuyen_mais').filter(k => k.ma_km !== maKm);
  DB.set('khuyen_mais', kms);
  showToast('Đã xóa khuyến mãi!', 'info');
  renderAdminPricing();
}

function toggleCombo(maCombo) {
  const combos = DB.get('combos');
  const idx = combos.findIndex(c => c.ma_combo === maCombo);
  if (idx !== -1) {
    combos[idx].trang_thai = combos[idx].trang_thai === 'DangBan' ? 'NgungBan' : 'DangBan';
    DB.set('combos', combos);
    renderAdminPricing();
  }
}

async function savePromo() {
  const data = {
    ma_km: Date.now(),
    ma_code: document.getElementById('pm_maCode').value.toUpperCase(),
    ten_km: document.getElementById('pm_tenKm').value,
    loai_giam: document.getElementById('pm_loaiGiam').value,
    gia_tri: Number(document.getElementById('pm_giaTri').value),
    ngay_bat_dau: document.getElementById('pm_ngayBD').value,
    ngay_ket_thuc: document.getElementById('pm_ngayKT').value,
    doi_tuong_ap_dung: document.getElementById('pm_doiTuong').value,
    so_luot_toi_da: Number(document.getElementById('pm_soLuot').value) || null,
    so_luot_da_dung: 0, trang_thai: 'HoatDong'
  };
  if (!data.ma_code || !data.ten_km || !data.gia_tri) { showToast('Nhập đầy đủ thông tin!', 'warning'); return; }
  showLoading(true); await simulateDelay(400);
  const kms = DB.get('khuyen_mais');
  if (kms.find(k => k.ma_code === data.ma_code)) { showLoading(false); showToast('Mã khuyến mãi đã tồn tại!', 'error'); return; }
  kms.push(data);
  DB.set('khuyen_mais', kms);
  showLoading(false);
  showToast('Thêm khuyến mãi thành công!', 'success');
  closeModal('modalPromoForm');
  renderAdminPricing();
}

/** Quản lý nhân viên - UC22 */
function renderAdminStaff() {
  const nvs = DB.get('tai_khoans').filter(u => u.vai_tro === 'NhanVien');
  document.getElementById('adminStaffTable').innerHTML = nvs.map(u => `<tr>
    <td>${u.ma_nv_code || 'N/A'}</td>
    <td>${u.ho_ten}</td>
    <td>${u.email}</td>
    <td>${u.sdt}</td>
    <td>${u.chuc_vu || 'N/A'}</td>
    <td><span class="badge badge-${u.trang_thai==='HoatDong'?'success':'danger'}">${u.trang_thai}</span></td>
    <td>
      <button class="btn btn-${u.trang_thai==='HoatDong'?'danger':'success'} btn-sm" onclick="toggleStaffStatus(${u.ma_tk})">
        ${u.trang_thai==='HoatDong'?'🔒 Khóa':'🔓 Mở'}
      </button>
    </td>
  </tr>`).join('') || '<tr><td colspan="7" class="text-center text-muted">Chưa có nhân viên</td></tr>';
}

function toggleStaffStatus(maTk) {
  const tks = DB.get('tai_khoans');
  const idx = tks.findIndex(u => u.ma_tk === maTk);
  if (idx !== -1) {
    tks[idx].trang_thai = tks[idx].trang_thai === 'HoatDong' ? 'BiKhoa' : 'HoatDong';
    DB.set('tai_khoans', tks);
    renderAdminStaff();
    showToast('Cập nhật trạng thái nhân viên!', 'info');
  }
}

async function saveNewStaff() {
  const data = {
    email: document.getElementById('nv_email').value,
    sdt: document.getElementById('nv_sdt').value,
    mat_khau: document.getElementById('nv_matKhau').value || '123456',
    ho_ten: document.getElementById('nv_hoTen').value,
    chuc_vu: document.getElementById('nv_chucVu').value,
    vai_tro: 'NhanVien', trang_thai: 'HoatDong',
    ma_nv_code: 'NV' + String(Date.now()).slice(-4)
  };
  if (!data.email || !data.ho_ten) { showToast('Nhập đầy đủ thông tin!', 'warning'); return; }
  showLoading(true); await simulateDelay(500);
  const tks = DB.get('tai_khoans');
  if (tks.find(u => u.email === data.email)) { showLoading(false); showToast('Email đã tồn tại!', 'error'); return; }
  data.ma_tk = Math.max(...tks.map(u => u.ma_tk)) + 1;
  tks.push(data);
  DB.set('tai_khoans', tks);
  showLoading(false);
  showToast('Thêm nhân viên thành công!', 'success');
  closeModal('modalStaffForm');
  renderAdminStaff();
}

/** Quản lý đơn hàng */
function renderAdminOrders() {
  const dons = DB.get('don_dat_ves').slice().reverse();
  document.getElementById('adminOrdersTable').innerHTML = dons.map(d => `<tr>
    <td>${d.ma_code_don}</td>
    <td>${d._ho_ten || 'Khách'}</td>
    <td>${d._ten_phim || ''}</td>
    <td><span class="badge badge-info">${d.kenh_ban}</span></td>
    <td><span class="badge ${d.trang_thai==='DaTT'?'badge-success':d.trang_thai==='DaHuy'?'badge-danger':'badge-warning'}">${d.trang_thai}</span></td>
    <td class="text-primary fw-bold">${formatMoney(d.tong_tien)}</td>
    <td>${formatDateTime(d.ngay_tao)}</td>
  </tr>`).join('') || '<tr><td colspan="7" class="text-center text-muted">Chưa có đơn nào</td></tr>';
}

/** Thống kê báo cáo - UC23 */
function renderAdminReport() {
  const dons = DB.get('don_dat_ves').filter(d => d.trang_thai === 'DaTT');
  const ves = DB.get('ves').filter(v => v.trang_thai !== 'DaHuy');
  const tongDoanhThu = dons.reduce((sum, d) => sum + d.tong_tien, 0);
  const online = dons.filter(d => d.kenh_ban === 'Online');
  const quay = dons.filter(d => d.kenh_ban === 'TaiQuay');

  document.getElementById('reportSummary').innerHTML = `
    <div class="stats-grid">
      <div class="stat-card"><div class="stat-icon" style="background:rgba(229,9,20,0.15)">💰</div><div><div class="stat-value">${formatMoney(tongDoanhThu)}</div><div class="stat-label">Tổng doanh thu</div></div></div>
      <div class="stat-card"><div class="stat-icon" style="background:rgba(40,167,69,0.15)">🎫</div><div><div class="stat-value">${ves.length}</div><div class="stat-label">Số vé đã bán</div></div></div>
      <div class="stat-card"><div class="stat-icon" style="background:rgba(23,162,184,0.15)">🌐</div><div><div class="stat-value">${online.length}</div><div class="stat-label">Đặt online</div></div></div>
      <div class="stat-card"><div class="stat-icon" style="background:rgba(245,166,35,0.15)">🏪</div><div><div class="stat-value">${quay.length}</div><div class="stat-label">Bán tại quầy</div></div></div>
    </div>
  `;

  // Doanh thu theo phim
  const phimRev = {};
  dons.forEach(d => {
    const suat = DB.get('suat_chieus').find(s => s.ma_suat === d.ma_suat);
    const phimId = suat ? suat.ma_phim : null;
    if (phimId) phimRev[phimId] = (phimRev[phimId] || 0) + d.tong_tien;
  });

  document.getElementById('reportPhimTable').innerHTML = Object.entries(phimRev).map(([id, rev]) => {
    const phim = DB.get('phims').find(p => p.ma_phim === Number(id));
    const donPhim = dons.filter(d => {
      const suat = DB.get('suat_chieus').find(s => s.ma_suat === d.ma_suat);
      return suat && suat.ma_phim === Number(id);
    });
    return `<tr>
      <td>${phim ? phim.ten_phim : '?'}</td>
      <td>${donPhim.length} đơn</td>
      <td>${donPhim.reduce((sum, d) => sum + DB.get('ves').filter(v => v.ma_don === d.ma_don).length, 0)} vé</td>
      <td class="text-primary fw-bold">${formatMoney(rev)}</td>
    </tr>`;
  }).join('') || '<tr><td colspan="4" class="text-muted text-center">Chưa có dữ liệu</td></tr>';
}

// ============================================================
// 12. MODAL MANAGEMENT
// ============================================================

function openModal(id) { const m = document.getElementById(id); if (m) m.classList.remove('hidden'); }
function closeModal(id) { const m = document.getElementById(id); if (m) m.classList.add('hidden'); }
function closeAllModals() { document.querySelectorAll('.modal-overlay').forEach(m => m.classList.add('hidden')); }

// Đóng modal khi click overlay
document.addEventListener('click', function(e) {
  if (e.target.classList.contains('modal-overlay')) closeAllModals();
});

// ============================================================
// 13. PROFILE MANAGEMENT
// ============================================================

function openProfile() {
  if (!APP.currentUser) return;
  document.getElementById('pf_hoTen').value = APP.currentUser.ho_ten;
  document.getElementById('pf_email').value = APP.currentUser.email;
  document.getElementById('pf_sdt').value = APP.currentUser.sdt || '';
  document.getElementById('pf_maSo').value = APP.currentUser.ma_so_sv_cb || '';
  document.getElementById('pf_vaiTro').textContent = APP.currentUser.vai_tro;
  openModal('modalProfile');
}

function saveProfile() {
  const data = {
    ho_ten: document.getElementById('pf_hoTen').value.trim(),
    sdt: document.getElementById('pf_sdt').value.trim(),
    ma_so_sv_cb: document.getElementById('pf_maSo').value.trim()
  };
  if (!data.ho_ten) { showToast('Nhập họ tên!', 'warning'); return; }
  doUpdateProfile(data);
  closeModal('modalProfile');
}

function openChangePassword() {
  document.getElementById('cp_matKhauCu').value = '';
  document.getElementById('cp_matKhauMoi').value = '';
  document.getElementById('cp_xacNhan').value = '';
  openModal('modalChangePassword');
}

function submitChangePassword() {
  const cu = document.getElementById('cp_matKhauCu').value;
  const moi = document.getElementById('cp_matKhauMoi').value;
  const xn = document.getElementById('cp_xacNhan').value;
  if (moi !== xn) { showToast('Mật khẩu xác nhận không khớp!', 'error'); return; }
  if (moi.length < 6) { showToast('Mật khẩu phải có ít nhất 6 ký tự!', 'warning'); return; }
  doChangePassword(cu, moi);
}

// ============================================================
// 14. KHỞI TẠO ỨNG DỤNG
// ============================================================

document.addEventListener('DOMContentLoaded', function () {
  // Khởi tạo DB
  DB.init();

  // Phục hồi phiên đăng nhập
  const savedUser = localStorage.getItem('tdmu_current_user');
  if (savedUser) { APP.currentUser = JSON.parse(savedUser); }
  updateNavbar();

  // Điều hướng mặc định
  navigate('home');

  // Nếu là admin/nhân viên, chuyển đến trang tương ứng
  if (APP.currentUser) {
    if (APP.currentUser.vai_tro === 'QuanLy') navigate('admin');
    else if (APP.currentUser.vai_tro === 'NhanVien') navigate('staff');
  }

  // Tìm kiếm phim (hero)
  document.getElementById('heroSearchBtn').addEventListener('click', function () {
    const kw = document.getElementById('heroSearch').value.trim();
    navigate('movies');
    setTimeout(() => { document.getElementById('searchFilmInput').value = kw; filterPhims(); }, 100);
  });

  document.getElementById('heroSearch').addEventListener('keyup', function (e) {
    if (e.key === 'Enter') document.getElementById('heroSearchBtn').click();
  });

  // Form đăng nhập
  document.getElementById('loginForm').addEventListener('submit', function (e) {
    e.preventDefault();
    doLogin(document.getElementById('loginEmail').value, document.getElementById('loginPassword').value);
  });

  // Form đăng ký
  document.getElementById('registerForm').addEventListener('submit', function (e) {
    e.preventDefault();
    doRegister({
      ho_ten: document.getElementById('regHoTen').value,
      email: document.getElementById('regEmail').value,
      sdt: document.getElementById('regSDT').value,
      mat_khau: document.getElementById('regPassword').value,
      ma_so: document.getElementById('regMaSo').value
    });
  });

  // Toggle hiện/ẩn mật khẩu
  document.querySelectorAll('.toggle-password').forEach(btn => {
    btn.addEventListener('click', function () {
      const input = this.previousElementSibling;
      input.type = input.type === 'password' ? 'text' : 'password';
      this.textContent = input.type === 'password' ? '👁' : '🙈';
    });
  });

  // User menu dropdown
  document.getElementById('navUserBtn').addEventListener('click', function (e) {
    e.stopPropagation();
    document.getElementById('userDropdown').classList.toggle('hidden');
  });
  document.addEventListener('click', function () {
    document.getElementById('userDropdown').classList.add('hidden');
  });

  // Thanh điều hướng
  document.querySelectorAll('.nav-link[data-page]').forEach(link => {
    link.addEventListener('click', function (e) {
      e.preventDefault();
      navigate(this.dataset.page);
    });
  });

  // Admin sidebar
  document.querySelectorAll('.sidebar-nav-item[data-section]').forEach(item => {
    item.addEventListener('click', function () {
      showAdminSection(this.dataset.section);
    });
  });

  console.log('✅ Rạp TDMU Website khởi tạo thành công!');
});
