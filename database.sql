-- ============================================================
-- CƠ SỞ DỮ LIỆU: HỆ THỐNG QUẢN LÝ ĐẶT VÉ XEM PHIM RẠP TDMU
-- Phiên bản: SQL Server
-- Mô tả: Script tạo toàn bộ 22 bảng theo thiết kế báo cáo
-- ============================================================

USE master;
GO

-- Tạo database nếu chưa tồn tại
IF NOT EXISTS (SELECT name FROM sys.databases WHERE name = 'RapTDMU')
BEGIN
    CREATE DATABASE RapTDMU
    COLLATE Vietnamese_CI_AS;
END
GO

USE RapTDMU;
GO

-- ============================================================
-- XÓA CÁC BẢNG CŨ (theo thứ tự phụ thuộc khóa ngoại)
-- ============================================================
IF OBJECT_ID('thanh_toan', 'U') IS NOT NULL DROP TABLE thanh_toan;
IF OBJECT_ID('giu_ghe', 'U') IS NOT NULL DROP TABLE giu_ghe;
IF OBJECT_ID('chi_tiet_combo', 'U') IS NOT NULL DROP TABLE chi_tiet_combo;
IF OBJECT_ID('ve', 'U') IS NOT NULL DROP TABLE ve;
IF OBJECT_ID('don_dat_ve', 'U') IS NOT NULL DROP TABLE don_dat_ve;
IF OBJECT_ID('ma_xac_thuc', 'U') IS NOT NULL DROP TABLE ma_xac_thuc;
IF OBJECT_ID('nhat_ky', 'U') IS NOT NULL DROP TABLE nhat_ky;
IF OBJECT_ID('nhan_vien', 'U') IS NOT NULL DROP TABLE nhan_vien;
IF OBJECT_ID('khach_hang', 'U') IS NOT NULL DROP TABLE khach_hang;
IF OBJECT_ID('suat_chieu', 'U') IS NOT NULL DROP TABLE suat_chieu;
IF OBJECT_ID('chi_tiet_bang_gia', 'U') IS NOT NULL DROP TABLE chi_tiet_bang_gia;
IF OBJECT_ID('phim_the_loai', 'U') IS NOT NULL DROP TABLE phim_the_loai;
IF OBJECT_ID('ghe', 'U') IS NOT NULL DROP TABLE ghe;
IF OBJECT_ID('phong_chieu', 'U') IS NOT NULL DROP TABLE phong_chieu;
IF OBJECT_ID('phim', 'U') IS NOT NULL DROP TABLE phim;
IF OBJECT_ID('khuyen_mai', 'U') IS NOT NULL DROP TABLE khuyen_mai;
IF OBJECT_ID('tai_khoan', 'U') IS NOT NULL DROP TABLE tai_khoan;
IF OBJECT_ID('bang_gia', 'U') IS NOT NULL DROP TABLE bang_gia;
IF OBJECT_ID('combo', 'U') IS NOT NULL DROP TABLE combo;
IF OBJECT_ID('loai_ghe', 'U') IS NOT NULL DROP TABLE loai_ghe;
IF OBJECT_ID('the_loai', 'U') IS NOT NULL DROP TABLE the_loai;
IF OBJECT_ID('rap', 'U') IS NOT NULL DROP TABLE rap;
GO

-- ============================================================
-- BẢNG 1: RẠP (rap)
-- Lưu thông tin các rạp chiếu phim
-- ============================================================
CREATE TABLE rap (
    ma_rap      INT IDENTITY(1,1) PRIMARY KEY,  -- Khóa chính tự tăng
    ten_rap     NVARCHAR(100) NOT NULL,          -- Tên rạp chiếu phim
    dia_chi     NVARCHAR(200),                   -- Địa chỉ rạp
    trang_thai  VARCHAR(20) DEFAULT 'Hoat dong'  -- Trạng thái: Hoat dong / Tam ngung
);
GO

-- ============================================================
-- BẢNG 2: THỂ LOẠI PHIM (the_loai)
-- Lưu các thể loại: Hành động, Hài, Kinh dị...
-- ============================================================
CREATE TABLE the_loai (
    ma_the_loai INT IDENTITY(1,1) PRIMARY KEY,  -- Khóa chính
    ten_the_loai NVARCHAR(50) NOT NULL           -- Tên thể loại
);
GO

-- ============================================================
-- BẢNG 3: LOẠI GHẾ (loai_ghe)
-- Phân loại ghế: Thường, VIP, Đôi
-- ============================================================
CREATE TABLE loai_ghe (
    ma_loai_ghe INT IDENTITY(1,1) PRIMARY KEY,  -- Khóa chính
    ten_loai    VARCHAR(50) NOT NULL,            -- Tên loại ghế
    so_cho      TINYINT DEFAULT 1                -- Số chỗ ngồi (ghế đôi = 2)
);
GO

-- ============================================================
-- BẢNG 4: COMBO BẮP NƯỚC (combo)
-- Danh sách các combo đồ ăn kèm vé
-- ============================================================
CREATE TABLE combo (
    ma_combo    INT IDENTITY(1,1) PRIMARY KEY,  -- Khóa chính
    ten_combo   NVARCHAR(100) NOT NULL,          -- Tên combo
    mo_ta       NVARCHAR(300),                   -- Mô tả chi tiết
    gia         DECIMAL(12,0) NOT NULL,          -- Giá tiền (VND)
    trang_thai  VARCHAR(20) DEFAULT 'Dang ban'   -- Trạng thái: Dang ban / Ngung ban
);
GO

-- ============================================================
-- BẢNG 5: BẢNG GIÁ (bang_gia)
-- Các bảng giá vé theo thời kỳ
-- ============================================================
CREATE TABLE bang_gia (
    ma_bang_gia  INT IDENTITY(1,1) PRIMARY KEY, -- Khóa chính
    ten_bang_gia NVARCHAR(100) NOT NULL,         -- Tên bảng giá
    hieu_luc_tu  DATE NOT NULL,                 -- Ngày bắt đầu áp dụng
    hieu_luc_den DATE                            -- Ngày kết thúc áp dụng (NULL = không giới hạn)
);
GO

-- ============================================================
-- BẢNG 6: TÀI KHOẢN (tai_khoan)
-- Thông tin đăng nhập cho tất cả người dùng
-- ============================================================
CREATE TABLE tai_khoan (
    ma_tk           INT IDENTITY(1,1) PRIMARY KEY, -- Khóa chính
    email           NVARCHAR(100) UNIQUE NOT NULL,  -- Email (khóa độc nhất)
    so_dien_thoai   VARCHAR(15) UNIQUE,             -- Số điện thoại (khóa độc nhất)
    mat_khau_hash   VARCHAR(255) NOT NULL,          -- Mật khẩu đã mã hóa (bcrypt/SHA256)
    vai_tro         VARCHAR(20) DEFAULT 'KhachHang', -- Vai trò: KhachHang / NhanVien / QuanLy
    trang_thai      VARCHAR(20) DEFAULT 'Hoat dong', -- Trạng thái tài khoản
    so_lan_sai      TINYINT DEFAULT 0,              -- Số lần nhập sai mật khẩu liên tiếp
    khoa_den        DATETIME2,                      -- Thời gian bị khóa tạm thời
    ngay_tao        DATETIME2 DEFAULT GETDATE()     -- Ngày tạo tài khoản
);
GO

-- ============================================================
-- BẢNG 7: KHUYẾN MÃI (khuyen_mai)
-- Các chương trình ưu đãi, giảm giá
-- ============================================================
CREATE TABLE khuyen_mai (
    ma_km               INT IDENTITY(1,1) PRIMARY KEY, -- Khóa chính
    ma_code             VARCHAR(30) UNIQUE NOT NULL,   -- Mã giảm giá nhập tay
    ten_km              NVARCHAR(100) NOT NULL,         -- Tên chương trình
    loai_giam           VARCHAR(15) NOT NULL,           -- PhanTram / SoTien
    gia_tri             DECIMAL(12,0) NOT NULL,         -- Mức giảm
    ngay_bat_dau        DATETIME2 NOT NULL,             -- Thời gian bắt đầu
    ngay_ket_thuc       DATETIME2 NOT NULL,             -- Thời gian kết thúc
    doi_tuong_ap_dung   VARCHAR(20) DEFAULT 'TatCa',   -- TatCa / SVTDMU / CBTDMU
    so_luot_toi_da      INT,                            -- Tổng số lượt dùng (NULL = không giới hạn)
    so_luot_da_dung     INT DEFAULT 0,                  -- Số lượt đã sử dụng
    trang_thai          VARCHAR(20) DEFAULT 'HoatDong'  -- HoatDong / TamDung
);
GO

-- ============================================================
-- BẢNG 8: PHIM (phim)
-- Thông tin các bộ phim
-- ============================================================
CREATE TABLE phim (
    ma_phim         INT IDENTITY(1,1) PRIMARY KEY,  -- Khóa chính
    ten_phim        NVARCHAR(200) NOT NULL,          -- Tên bộ phim
    thoi_luong      INT NOT NULL,                   -- Thời lượng (phút)
    do_tuoi         VARCHAR(5) DEFAULT 'P',         -- Phân loại: P / T13 / T16 / T18
    ngon_ngu        NVARCHAR(50),                   -- Ngôn ngữ / Phụ đề
    dao_dien        NVARCHAR(100),                  -- Đạo diễn
    dien_vien       NVARCHAR(300),                  -- Danh sách diễn viên
    mo_ta           NVARCHAR(MAX),                  -- Tóm tắt nội dung phim
    poster_url      VARCHAR(300),                   -- Đường dẫn ảnh poster
    trailer_url     VARCHAR(300),                   -- Đường dẫn video trailer (YouTube)
    ngay_khoi_chieu DATE,                           -- Ngày khởi chiếu tại rạp
    trang_thai      VARCHAR(20) DEFAULT 'SapChieu'  -- DangChieu / SapChieu / NgungChieu
);
GO

-- ============================================================
-- BẢNG 9: PHÒNG CHIẾU (phong_chieu)
-- Thông tin phòng chiếu thuộc rạp
-- ============================================================
CREATE TABLE phong_chieu (
    ma_phong        INT IDENTITY(1,1) PRIMARY KEY, -- Khóa chính
    ma_rap          INT NOT NULL,                   -- FK → rap
    ten_phong       NVARCHAR(50) NOT NULL,          -- Tên/Số phòng chiếu
    so_hang         TINYINT,                        -- Tổng số hàng ghế
    so_ghe_moi_hang TINYINT,                        -- Số ghế tối đa mỗi hàng
    trang_thai      VARCHAR(20) DEFAULT 'HoatDong', -- HoatDong / BaoTri / NgungSuDung
    CONSTRAINT FK_PhongChieu_Rap FOREIGN KEY (ma_rap) REFERENCES rap(ma_rap)
);
GO

-- ============================================================
-- BẢNG 10: GHẾ (ghe)
-- Chi tiết từng ghế trong phòng chiếu
-- ============================================================
CREATE TABLE ghe (
    ma_ghe      INT IDENTITY(1,1) PRIMARY KEY,  -- Khóa chính
    ma_phong    INT NOT NULL,                    -- FK → phong_chieu
    ma_loai_ghe INT NOT NULL,                   -- FK → loai_ghe
    hang        CHAR(1) NOT NULL,                -- Ký hiệu hàng: A, B, C...
    so          TINYINT NOT NULL,                -- Số thứ tự ghế: 1, 2, 3...
    su_dung     BIT DEFAULT 1,                  -- 1 = Đang dùng, 0 = Không dùng
    CONSTRAINT FK_Ghe_Phong FOREIGN KEY (ma_phong) REFERENCES phong_chieu(ma_phong),
    CONSTRAINT FK_Ghe_LoaiGhe FOREIGN KEY (ma_loai_ghe) REFERENCES loai_ghe(ma_loai_ghe)
);
GO

-- ============================================================
-- BẢNG 11: PHIM - THỂ LOẠI (phim_the_loai)
-- Bảng trung gian quan hệ n-n giữa Phim và Thể loại
-- ============================================================
CREATE TABLE phim_the_loai (
    ma_phim     INT NOT NULL,  -- FK → phim
    ma_the_loai INT NOT NULL,  -- FK → the_loai
    CONSTRAINT PK_PhimTheLoai PRIMARY KEY (ma_phim, ma_the_loai),
    CONSTRAINT FK_PTL_Phim FOREIGN KEY (ma_phim) REFERENCES phim(ma_phim),
    CONSTRAINT FK_PTL_TheLoai FOREIGN KEY (ma_the_loai) REFERENCES the_loai(ma_the_loai)
);
GO

-- ============================================================
-- BẢNG 12: CHI TIẾT BẢNG GIÁ (chi_tiet_bang_gia)
-- Giá vé theo loại ghế, loại ngày và khung giờ
-- ============================================================
CREATE TABLE chi_tiet_bang_gia (
    ma_ctbg     INT IDENTITY(1,1) PRIMARY KEY,  -- Khóa chính
    ma_bang_gia INT NOT NULL,                   -- FK → bang_gia
    ma_loai_ghe INT NOT NULL,                   -- FK → loai_ghe
    loai_ngay   VARCHAR(15) NOT NULL,           -- ThuongNgay / CuoiTuan / NgayLe
    khung_gio   VARCHAR(10),                    -- VD: Sang / Chieu / Toi
    gia         DECIMAL(12,0) NOT NULL,         -- Giá vé (VND)
    CONSTRAINT FK_CTBG_BangGia FOREIGN KEY (ma_bang_gia) REFERENCES bang_gia(ma_bang_gia),
    CONSTRAINT FK_CTBG_LoaiGhe FOREIGN KEY (ma_loai_ghe) REFERENCES loai_ghe(ma_loai_ghe)
);
GO

-- ============================================================
-- BẢNG 13: SUẤT CHIẾU (suat_chieu)
-- Lịch chiếu phim tại từng phòng
-- ============================================================
CREATE TABLE suat_chieu (
    ma_suat     INT IDENTITY(1,1) PRIMARY KEY,  -- Khóa chính
    ma_phim     INT NOT NULL,                   -- FK → phim
    ma_phong    INT NOT NULL,                   -- FK → phong_chieu
    ma_bang_gia INT NOT NULL,                   -- FK → bang_gia
    gio_bat_dau DATETIME2 NOT NULL,             -- Thời gian bắt đầu chiếu
    gio_ket_thuc DATETIME2 NOT NULL,            -- Thời gian kết thúc
    trang_thai  VARCHAR(20) DEFAULT 'SapChieu', -- SapChieu / DangChieu / DaChieu / Huy
    CONSTRAINT FK_SC_Phim FOREIGN KEY (ma_phim) REFERENCES phim(ma_phim),
    CONSTRAINT FK_SC_Phong FOREIGN KEY (ma_phong) REFERENCES phong_chieu(ma_phong),
    CONSTRAINT FK_SC_BangGia FOREIGN KEY (ma_bang_gia) REFERENCES bang_gia(ma_bang_gia)
);
GO

-- ============================================================
-- BẢNG 14: KHÁCH HÀNG (khach_hang)
-- Thông tin khách hàng (kế thừa từ tai_khoan)
-- ============================================================
CREATE TABLE khach_hang (
    ma_kh       INT IDENTITY(1,1) PRIMARY KEY, -- Khóa chính
    ma_tk       INT NOT NULL,                   -- FK → tai_khoan
    ho_ten      NVARCHAR(100) NOT NULL,         -- Họ và tên
    ma_so_sv_cb VARCHAR(20),                    -- Mã SV hoặc Cán bộ TDMU
    doi_tuong   VARCHAR(20) DEFAULT 'BenNgoai', -- BenNgoai / SVTDMU / CBTDMU
    CONSTRAINT FK_KH_TaiKhoan FOREIGN KEY (ma_tk) REFERENCES tai_khoan(ma_tk)
);
GO

-- ============================================================
-- BẢNG 15: NHÂN VIÊN (nhan_vien)
-- Thông tin nhân viên rạp
-- ============================================================
CREATE TABLE nhan_vien (
    ma_nv           INT IDENTITY(1,1) PRIMARY KEY, -- Khóa chính
    ma_tk           INT NOT NULL,                   -- FK → tai_khoan
    ma_nv_code      VARCHAR(20) UNIQUE NOT NULL,    -- Mã nhân viên (độc nhất)
    ho_ten          NVARCHAR(100) NOT NULL,         -- Họ và tên
    so_dien_thoai   VARCHAR(15),                    -- Số điện thoại
    chuc_vu         NVARCHAR(50),                   -- NV ban ve / NV soat ve / Quan ly
    CONSTRAINT FK_NV_TaiKhoan FOREIGN KEY (ma_tk) REFERENCES tai_khoan(ma_tk)
);
GO

-- ============================================================
-- BẢNG 16: NHẬT KÝ HỆ THỐNG (nhat_ky)
-- Ghi lại các thao tác quan trọng để truy vết
-- ============================================================
CREATE TABLE nhat_ky (
    ma_nk       BIGINT IDENTITY(1,1) PRIMARY KEY, -- Khóa chính
    ma_tk       INT,                               -- FK → tai_khoan (người thực hiện)
    hanh_dong   VARCHAR(30),                       -- Them / Sua / Xoa / Huy
    doi_tuong   VARCHAR(30),                       -- Tên bảng bị tác động
    ma_doi_tuong INT,                              -- ID record bị tác động
    chi_tiet    NVARCHAR(500),                     -- Chi tiết sự kiện
    thoi_gian   DATETIME2 DEFAULT GETDATE(),       -- Thời gian ghi nhận
    CONSTRAINT FK_NK_TaiKhoan FOREIGN KEY (ma_tk) REFERENCES tai_khoan(ma_tk)
);
GO

-- ============================================================
-- BẢNG 17: MÃ XÁC THỰC (ma_xac_thuc)
-- OTP dùng để xác thực email hoặc khôi phục mật khẩu
-- ============================================================
CREATE TABLE ma_xac_thuc (
    ma_xt       INT IDENTITY(1,1) PRIMARY KEY,  -- Khóa chính
    ma_tk       INT NOT NULL,                   -- FK → tai_khoan
    muc_dich    VARCHAR(20) NOT NULL,           -- KichHoat / QuenMatKhau
    ma_otp_hash VARCHAR(255) NOT NULL,          -- Mã OTP đã mã hóa
    het_han     DATETIME2 NOT NULL,             -- Thời gian hết hạn
    da_dung     BIT DEFAULT 0,                  -- 0 = Chưa dùng, 1 = Đã dùng
    CONSTRAINT FK_MXT_TaiKhoan FOREIGN KEY (ma_tk) REFERENCES tai_khoan(ma_tk)
);
GO

-- ============================================================
-- BẢNG 18: ĐƠN ĐẶT VÉ (don_dat_ve)
-- Thông tin đơn đặt vé của khách hàng
-- ============================================================
CREATE TABLE don_dat_ve (
    ma_don          INT IDENTITY(1,1) PRIMARY KEY, -- Khóa chính
    ma_code_don     VARCHAR(20) UNIQUE NOT NULL,    -- Mã đơn hiển thị cho KH (VD: DDV2024001)
    ma_kh           INT,                            -- FK → khach_hang (đặt online)
    ma_nv           INT,                            -- FK → nhan_vien (bán tại quầy)
    ma_suat         INT NOT NULL,                   -- FK → suat_chieu
    ma_km           INT,                            -- FK → khuyen_mai (nếu có)
    kenh_ban        VARCHAR(10) DEFAULT 'Online',   -- Online / TaiQuay
    tong_tien_goc   DECIMAL(12,0) NOT NULL,        -- Tổng tiền trước giảm giá
    tien_giam       DECIMAL(12,0) DEFAULT 0,       -- Số tiền được giảm
    tong_tien       DECIMAL(12,0) NOT NULL,        -- Số tiền phải thanh toán
    trang_thai      VARCHAR(20) DEFAULT 'ChoTT',   -- ChoTT / DaTT / DaHuy / HetHan
    han_giu_den     DATETIME2,                      -- Hạn chót giữ ghế (10 phút sau tạo đơn)
    ngay_tao        DATETIME2 DEFAULT GETDATE(),    -- Thời điểm tạo đơn
    CONSTRAINT FK_DDV_KhachHang FOREIGN KEY (ma_kh) REFERENCES khach_hang(ma_kh),
    CONSTRAINT FK_DDV_NhanVien FOREIGN KEY (ma_nv) REFERENCES nhan_vien(ma_nv),
    CONSTRAINT FK_DDV_SuatChieu FOREIGN KEY (ma_suat) REFERENCES suat_chieu(ma_suat),
    CONSTRAINT FK_DDV_KhuyenMai FOREIGN KEY (ma_km) REFERENCES khuyen_mai(ma_km)
);
GO

-- ============================================================
-- BẢNG 19: VÉ (ve)
-- Chi tiết từng vé trong đơn đặt
-- ============================================================
CREATE TABLE ve (
    ma_ve           INT IDENTITY(1,1) PRIMARY KEY, -- Khóa chính
    ma_don          INT NOT NULL,                   -- FK → don_dat_ve
    ma_suat         INT NOT NULL,                   -- FK → suat_chieu
    ma_ghe          INT NOT NULL,                   -- FK → ghe
    gia_ve          DECIMAL(12,0) NOT NULL,         -- Giá vé thực tế tại thời điểm mua
    ma_qr           VARCHAR(64) UNIQUE NOT NULL,    -- Chuỗi mã QR để soát vé
    trang_thai      VARCHAR(20) DEFAULT 'ChuaDung', -- ChuaDung / DaDung / DaHuy
    thoi_diem_soat  DATETIME2,                      -- Thời điểm quét mã soát vé
    ma_nv_soat      INT,                            -- FK → nhan_vien (NV soát vé)
    CONSTRAINT FK_Ve_Don FOREIGN KEY (ma_don) REFERENCES don_dat_ve(ma_don),
    CONSTRAINT FK_Ve_Suat FOREIGN KEY (ma_suat) REFERENCES suat_chieu(ma_suat),
    CONSTRAINT FK_Ve_Ghe FOREIGN KEY (ma_ghe) REFERENCES ghe(ma_ghe),
    CONSTRAINT FK_Ve_NVSoat FOREIGN KEY (ma_nv_soat) REFERENCES nhan_vien(ma_nv)
);
GO

-- ============================================================
-- BẢNG 20: CHI TIẾT COMBO ĐẶT MUA (chi_tiet_combo)
-- Combo đi kèm trong mỗi đơn đặt vé
-- ============================================================
CREATE TABLE chi_tiet_combo (
    ma_don      INT NOT NULL,           -- FK → don_dat_ve
    ma_combo    INT NOT NULL,           -- FK → combo
    so_luong    INT NOT NULL DEFAULT 1, -- Số lượng combo
    don_gia     DECIMAL(12,0) NOT NULL, -- Đơn giá tại thời điểm mua
    CONSTRAINT PK_ChiTietCombo PRIMARY KEY (ma_don, ma_combo),
    CONSTRAINT FK_CTC_Don FOREIGN KEY (ma_don) REFERENCES don_dat_ve(ma_don),
    CONSTRAINT FK_CTC_Combo FOREIGN KEY (ma_combo) REFERENCES combo(ma_combo)
);
GO

-- ============================================================
-- BẢNG 21: GIỮ GHẾ TẠM THỜI (giu_ghe)
-- Cơ chế giữ ghế trong 10 phút khi đặt vé
-- ============================================================
CREATE TABLE giu_ghe (
    ma_suat     INT NOT NULL,       -- FK → suat_chieu
    ma_ghe      INT NOT NULL,       -- FK → ghe
    ma_don      INT NOT NULL,       -- FK → don_dat_ve
    het_han     DATETIME2 NOT NULL, -- Thời gian hết hạn giữ ghế
    CONSTRAINT PK_GiuGhe PRIMARY KEY (ma_suat, ma_ghe),
    CONSTRAINT FK_GG_Suat FOREIGN KEY (ma_suat) REFERENCES suat_chieu(ma_suat),
    CONSTRAINT FK_GG_Ghe FOREIGN KEY (ma_ghe) REFERENCES ghe(ma_ghe),
    CONSTRAINT FK_GG_Don FOREIGN KEY (ma_don) REFERENCES don_dat_ve(ma_don)
);
GO

-- ============================================================
-- BẢNG 22: THANH TOÁN (thanh_toan)
-- Ghi nhận các giao dịch thanh toán và hoàn tiền
-- ============================================================
CREATE TABLE thanh_toan (
    ma_tt           INT IDENTITY(1,1) PRIMARY KEY, -- Khóa chính
    ma_don          INT NOT NULL,                   -- FK → don_dat_ve
    loai            VARCHAR(15) NOT NULL,           -- MuaVe / HoanTien
    phuong_thuc     VARCHAR(20),                    -- ViDienTu / TheNganHang / TienMat / QR
    so_tien         DECIMAL(12,0) NOT NULL,         -- Số tiền giao dịch
    ma_gd_cong      VARCHAR(64),                    -- Mã giao dịch từ cổng thanh toán
    trang_thai      VARCHAR(20) DEFAULT 'ChoXuLy',  -- ThanhCong / ThatBai / ChoXuLy
    thoi_diem       DATETIME2 DEFAULT GETDATE(),    -- Thời gian ghi nhận
    CONSTRAINT FK_TT_Don FOREIGN KEY (ma_don) REFERENCES don_dat_ve(ma_don)
);
GO

-- ============================================================
-- DỮ LIỆU MẪU - SEED DATA
-- ============================================================

-- Rạp
INSERT INTO rap (ten_rap, dia_chi, trang_thai) VALUES
(N'Rạp TDMU - Cơ sở chính', N'6 Trần Văn Ơn, Phú Hòa, Thủ Dầu Một, Bình Dương', 'HoatDong'),
(N'Rạp TDMU - Cơ sở phụ', N'Khu B, Trường ĐH Thủ Dầu Một, Bình Dương', 'HoatDong');

-- Thể loại phim
INSERT INTO the_loai (ten_the_loai) VALUES
(N'Hành động'), (N'Hài hước'), (N'Kinh dị'), (N'Tình cảm'),
(N'Hoạt hình'), (N'Khoa học viễn tưởng'), (N'Tâm lý'), (N'Lịch sử');

-- Loại ghế
INSERT INTO loai_ghe (ten_loai, so_cho) VALUES
(N'Ghế thường', 1), (N'Ghế VIP', 1), (N'Ghế đôi', 2);

-- Combo bắp nước
INSERT INTO combo (ten_combo, mo_ta, gia, trang_thai) VALUES
(N'Combo 1 (Nhỏ)', N'1 bắp rang bơ nhỏ + 1 nước ngọt nhỏ', 55000, 'DangBan'),
(N'Combo 2 (Vừa)', N'1 bắp rang bơ vừa + 2 nước ngọt vừa', 90000, 'DangBan'),
(N'Combo 3 (Lớn)', N'1 bắp rang bơ lớn + 2 nước ngọt lớn + 1 hotdog', 130000, 'DangBan'),
(N'Combo Đôi', N'2 bắp rang bơ vừa + 2 nước ngọt lớn', 150000, 'DangBan');

-- Bảng giá
INSERT INTO bang_gia (ten_bang_gia, hieu_luc_tu, hieu_luc_den) VALUES
(N'Bảng giá 2024-2026', '2024-01-01', '2026-12-31');

-- Chi tiết bảng giá
INSERT INTO chi_tiet_bang_gia (ma_bang_gia, ma_loai_ghe, loai_ngay, khung_gio, gia) VALUES
(1, 1, 'ThuongNgay', 'Sang', 70000), (1, 1, 'ThuongNgay', 'Chieu', 85000), (1, 1, 'ThuongNgay', 'Toi', 90000),
(1, 1, 'CuoiTuan',   'Sang', 85000), (1, 1, 'CuoiTuan',   'Chieu', 100000), (1, 1, 'CuoiTuan',  'Toi', 110000),
(1, 2, 'ThuongNgay', 'Sang', 100000),(1, 2, 'ThuongNgay', 'Chieu', 120000),(1, 2, 'ThuongNgay', 'Toi', 130000),
(1, 2, 'CuoiTuan',   'Sang', 120000),(1, 2, 'CuoiTuan',   'Chieu', 140000),(1, 2, 'CuoiTuan',  'Toi', 160000),
(1, 3, 'ThuongNgay', 'Sang', 160000),(1, 3, 'ThuongNgay', 'Chieu', 200000),(1, 3, 'ThuongNgay', 'Toi', 220000),
(1, 3, 'CuoiTuan',   'Sang', 200000),(1, 3, 'CuoiTuan',   'Chieu', 240000),(1, 3, 'CuoiTuan',  'Toi', 260000);

-- Tài khoản mẫu (password: "123456" - đã hash sha256)
INSERT INTO tai_khoan (email, so_dien_thoai, mat_khau_hash, vai_tro, trang_thai) VALUES
('admin@tdmu.edu.vn',    '0901000001', '8d969eef6ecad3c29a3a629280e686cf0c3f5d5a86aff3ca12020c923adc6c92', 'QuanLy',    'HoatDong'),
('banve@tdmu.edu.vn',    '0901000002', '8d969eef6ecad3c29a3a629280e686cf0c3f5d5a86aff3ca12020c923adc6c92', 'NhanVien',  'HoatDong'),
('soatve@tdmu.edu.vn',   '0901000003', '8d969eef6ecad3c29a3a629280e686cf0c3f5d5a86aff3ca12020c923adc6c92', 'NhanVien',  'HoatDong'),
('khachhang@gmail.com',  '0901000004', '8d969eef6ecad3c29a3a629280e686cf0c3f5d5a86aff3ca12020c923adc6c92', 'KhachHang', 'HoatDong');

-- Nhân viên
INSERT INTO nhan_vien (ma_tk, ma_nv_code, ho_ten, so_dien_thoai, chuc_vu) VALUES
(2, 'NV001', N'Nguyễn Văn An', '0901000002', N'Nhân viên bán vé'),
(3, 'NV002', N'Trần Thị Bình', '0901000003', N'Nhân viên soát vé');

-- Khách hàng
INSERT INTO khach_hang (ma_tk, ho_ten, ma_so_sv_cb, doi_tuong) VALUES
(4, N'Lê Văn Khách', '2424802010999', 'SVTDMU');

-- Phòng chiếu
INSERT INTO phong_chieu (ma_rap, ten_phong, so_hang, so_ghe_moi_hang, trang_thai) VALUES
(1, N'Phòng 1', 8, 10, 'HoatDong'),
(1, N'Phòng 2 VIP', 6, 8, 'HoatDong'),
(1, N'Phòng 3', 7, 12, 'HoatDong');

-- Ghế phòng 1 (8 hàng A-H, 10 ghế, hàng A thường, hàng G-H VIP)
DECLARE @hang CHAR(1), @so TINYINT, @ma_loai INT;
SET @hang = 'A';
WHILE @hang <= 'H'
BEGIN
    SET @so = 1;
    WHILE @so <= 10
    BEGIN
        SET @ma_loai = CASE WHEN @hang IN ('G','H') THEN 2 ELSE 1 END;
        INSERT INTO ghe (ma_phong, ma_loai_ghe, hang, so, su_dung)
        VALUES (1, @ma_loai, @hang, @so, 1);
        SET @so = @so + 1;
    END;
    SET @hang = CHAR(ASCII(@hang) + 1);
END;

-- Ghế phòng 2 VIP (6 hàng, 8 ghế, ghế đôi hàng E-F)
SET @hang = 'A';
WHILE @hang <= 'F'
BEGIN
    SET @so = 1;
    WHILE @so <= 8
    BEGIN
        SET @ma_loai = CASE WHEN @hang IN ('E','F') THEN 3 ELSE 2 END;
        INSERT INTO ghe (ma_phong, ma_loai_ghe, hang, so, su_dung)
        VALUES (2, @ma_loai, @hang, @so, 1);
        SET @so = @so + 1;
    END;
    SET @hang = CHAR(ASCII(@hang) + 1);
END;

-- Phim mẫu
INSERT INTO phim (ten_phim, thoi_luong, do_tuoi, ngon_ngu, dao_dien, dien_vien, mo_ta, poster_url, trailer_url, ngay_khoi_chieu, trang_thai) VALUES
(N'Avengers: Endgame', 181, 'T13', N'Tiếng Anh / Phụ đề Việt', N'Anthony Russo, Joe Russo',
 N'Robert Downey Jr., Chris Evans, Scarlett Johansson',
 N'Sau thất bại trước Thanos, các Avengers tập hợp để đảo ngược thiệt hại và khôi phục lại vũ trụ.',
 'https://image.tmdb.org/t/p/w500/or06FN3Dka5tukK1e9sl16pB3iy.jpg',
 'https://www.youtube.com/embed/TcMBFSGVi1c', '2024-10-15', 'DangChieu'),

(N'Deadpool & Wolverine', 128, 'T18', N'Tiếng Anh / Phụ đề Việt', N'Shawn Levy',
 N'Ryan Reynolds, Hugh Jackman',
 N'Deadpool và Wolverine cùng nhau chiến đấu để cứu đa vũ trụ Marvel.',
 'https://image.tmdb.org/t/p/w500/8cdWjvZQUExUUTzyp4t6EDMubfO.jpg',
 'https://www.youtube.com/embed/73_1biulkYk', '2024-11-01', 'DangChieu'),

(N'Inside Out 2', 100, 'P', N'Tiếng Anh / Phụ đề Việt', N'Kelsey Mann',
 N'Amy Poehler, Maya Hawke, Kensington Tallman',
 N'Riley bước vào tuổi teen và các cảm xúc mới xuất hiện, tạo ra sự hỗn loạn trong tâm trí cô bé.',
 'https://image.tmdb.org/t/p/w500/vpnVM9B6NMmQpWeZvzLvDESb2QY.jpg',
 'https://www.youtube.com/embed/LEjhY15eCx0', '2024-11-15', 'DangChieu'),

(N'Transformers One', 104, 'T13', N'Tiếng Anh / Phụ đề Việt', N'Josh Cooley',
 N'Chris Hemsworth, Brian Tyree Henry',
 N'Nguồn gốc bí ẩn của hai huyền thoại Transformers: Optimus Prime và Megatron.',
 'https://image.tmdb.org/t/p/w500/qbkAqmmEIZfrCO8ZQAuIuVMlWoV.jpg',
 'https://www.youtube.com/embed/JD2BYMd82V0', '2024-12-01', 'SapChieu'),

(N'The Wild Robot', 102, 'P', N'Tiếng Anh / Phụ đề Việt', N'Chris Sanders',
 N'Lupita Nyong''o, Pedro Pascal',
 N'Robot Roz bị trôi dạt lên một hoang đảo và phải thích nghi với thiên nhiên hoang dã.',
 'https://image.tmdb.org/t/p/w500/wTnV0TESA5ooxMYvCZO1kBkFNDX.jpg',
 'https://www.youtube.com/embed/jEBFG7zCCmg', '2024-12-10', 'SapChieu');

-- Thể loại phim
INSERT INTO phim_the_loai VALUES (1,1),(1,6),(2,1),(2,2),(3,2),(3,5),(4,1),(4,6),(5,2),(5,5);

-- Suất chiếu
INSERT INTO suat_chieu (ma_phim, ma_phong, ma_bang_gia, gio_bat_dau, gio_ket_thuc, trang_thai) VALUES
(1, 1, 1, '2026-11-20 09:00:00', '2026-11-20 12:01:00', 'SapChieu'),
(1, 1, 1, '2026-11-20 14:00:00', '2026-11-20 17:01:00', 'SapChieu'),
(1, 2, 1, '2026-11-20 19:30:00', '2026-11-20 22:31:00', 'SapChieu'),
(2, 1, 1, '2026-11-21 10:00:00', '2026-11-21 12:08:00', 'SapChieu'),
(2, 2, 1, '2026-11-21 15:30:00', '2026-11-21 17:38:00', 'SapChieu'),
(3, 3, 1, '2026-11-20 08:30:00', '2026-11-20 10:10:00', 'SapChieu'),
(3, 3, 1, '2026-11-21 13:00:00', '2026-11-21 14:40:00', 'SapChieu'),
(4, 1, 1, '2026-11-22 09:00:00', '2026-11-22 10:44:00', 'SapChieu'),
(5, 2, 1, '2026-11-22 14:00:00', '2026-11-22 15:42:00', 'SapChieu');

-- Khuyến mãi
INSERT INTO khuyen_mai (ma_code, ten_km, loai_giam, gia_tri, ngay_bat_dau, ngay_ket_thuc, doi_tuong_ap_dung, so_luot_toi_da, so_luot_da_dung, trang_thai) VALUES
('SVTDMU10', N'Ưu đãi Sinh viên TDMU 10%',  'PhanTram', 10, '2024-01-01', '2026-12-31', 'SVTDMU', NULL, 0, 'HoatDong'),
('CBTDMU15', N'Ưu đãi Cán bộ TDMU 15%',      'PhanTram', 15, '2024-01-01', '2026-12-31', 'CBTDMU', NULL, 0, 'HoatDong'),
('GIAMGIA50', N'Giảm 50.000đ cho đơn trên 150k', 'SoTien', 50000, '2024-11-01', '2024-11-30', 'TatCa', 100, 25, 'HoatDong'),
('KHAIMA20', N'Khách hàng mới giảm 20%',      'PhanTram', 20, '2024-11-01', '2024-12-31', 'TatCa', 50, 10, 'HoatDong');

PRINT N'✅ Tạo cơ sở dữ liệu RapTDMU thành công! Đã tạo 22 bảng và dữ liệu mẫu.';
GO
