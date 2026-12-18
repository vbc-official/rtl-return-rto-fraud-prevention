# Giảm tỷ lệ hoàn hàng (RTO) và kiểm soát gian lận đơn hàng hoàn

> **Nhóm chuyên môn:** Bán lẻ, POS, Kho vận & Chuỗi cung ứng | **Kho độc lập:** `vbc-official/rtl-return-rto-fraud-prevention` | **Giấy phép:** MIT

Phân tích nguyên nhân hoàn hàng (RTO - Return to Origin), thiết lập bộ lọc chấm điểm rủi ro bom hàng trước khi xuất kho, tối ưu quy trình xác nhận/giao hàng và kiểm soát gian lận tráo hàng hoàn.

---

## 1. Chức năng cốt lõi của Skill

Skill này giúp AI Agent và người dùng thực hiện trọn vẹn nghiệp vụ **Giảm tỷ lệ hoàn hàng (RTO) và kiểm soát gian lận đơn hàng hoàn** theo quy trình chuẩn hóa:
1. **Kiểm tra & thu thập đủ đầu vào bắt buộc:** Tự động rà soát 4 trường dữ liệu đầu vào trước khi xử lý.
2. **Thực thi theo quy trình 5 bước chuẩn:** Dẫn dắt từng bước từ phân tích điều kiện, áp dụng căn cứ pháp lý đến hoàn thiện hồ sơ/kết quả đầu ra.
3. **Kiểm soát rủi ro & nghiệm thu:** Áp dụng các quy tắc kiểm soát bắt buộc, cảnh báo lỗi thường gặp và xuất checklist nghiệm thu 4 điểm.

## 2. Khi nào kích hoạt & Câu lệnh gọi mẫu

- Tỷ lệ hoàn hàng (RTO) vượt ngưỡng 10-15% làm ăn mòn toàn bộ lợi nhuận quảng cáo và tốn kém chi phí đóng gói, vận chuyển 2 chiều.
- Doanh nghiệp thường xuyên gặp tình trạng khách đặt hàng ảo (bom hàng), khách từ chối nhận vì giao chậm hoặc sai mẫu.
- Phát hiện gói hàng hoàn trả về bị rạch hộp, tráo hàng giả/rác hoặc thiếu phụ kiện bên trong.

**Ví dụ câu lệnh gọi AI Agent (Prompt mẫu):**
- *"Áp dụng skill `rtl-return-rto-fraud-prevention` để thực hiện: Giảm tỷ lệ hoàn hàng (RTO) và kiểm soát gian lận đơn hàng hoàn."*
- *"Kiểm tra dữ liệu đầu vào và lập checklist nghiệm thu cho nghiệp vụ Giảm tỷ lệ hoàn hàng (RTO) và kiểm soát gian lận đơn hàng hoàn."*
- *"Hướng dẫn chi tiết từng bước và cảnh báo lỗi thường gặp khi làm Giảm tỷ lệ hoàn hàng (RTO) và kiểm soát gian lận đơn hàng hoàn."*

## 3. Căn cứ pháp lý & Chuẩn nghiệp vụ

- Bộ luật Dân sự 2015 và Luật Bảo vệ quyền lợi người tiêu dùng 2023 về nghĩa vụ giao hàng đúng thỏa thuận và quyền kiểm tra/trả hàng hợp pháp.
- Chính sách bảo vệ người bán (Seller Protection) và quy trình khiếu nại hàng hoàn có video bằng chứng của các sàn TMĐT (Shopee, TikTok Shop, Lazada) và 3PL.
- Mô hình phân tích nguyên nhân gốc rễ (Root Cause Analysis) tách biệt hoàn hàng chủ quan (lỗi shop) và hoàn hàng khách quan (khách bom/bưu tá).

## 4. Dữ liệu đầu vào cần chuẩn bị

| Trường dữ liệu | Mô tả & Yêu cầu cụ thể |
| :--- | :--- |
| **Dữ liệu đơn hoàn 3 tháng** | Danh sách mã đơn hoàn, lý do hoàn ghi trên hệ thống vận chuyển, khu vực địa lý, nguồn đơn (Ads, Livestream, Sàn) và nhân viên chốt đơn. |
| **Lịch sử mua hàng của SĐT** | Tỷ lệ giao thành công/hoàn của số điện thoại khách hàng (lịch sử nội bộ và điểm cảnh báo từ hệ thống POS/3PL). |
| **Thời gian xử lý & giao hàng** | Thời gian từ lúc đặt đơn đến lúc bàn giao VC (SLA đóng gói) và thời gian toàn trình giao hàng. |
| **Quy trình quay video** | Hệ thống camera tại bàn đóng gói (Outbound) và bàn mở hàng hoàn (Inbound Return). |

**Mẫu JSON đầu vào (`input.json`):**
```json
{
  "Dữ liệu đơn hoàn 3 tháng": "<Danh sách mã đơn hoàn, lý do hoàn ghi trên hệ th>",
  "Lịch sử mua hàng của SĐT": "<Tỷ lệ giao thành công/hoàn của số điện thoại khá>",
  "Thời gian xử lý & giao hàng": "<Thời gian từ lúc đặt đơn đến lúc bàn giao VC (SL>",
  "Quy trình quay video": "<Hệ thống camera tại bàn đóng gói (Outbound) và b>"
}
```

## 5. Quy trình thực hiện chi tiết từng bước

### Bước 1: Phân tích và phân loại nguyên nhân hoàn hàng (RTO Analytics)
  - Thống kê tỷ lệ RTO theo 4 chiều: Nguồn đơn (TikTok/FB/Web), Nhóm sản phẩm, Đơn vị vận chuyển/Khu vực, và Lý do hoàn.
  - Phân tách rõ: Hoàn do lỗi vận hành (giao chậm, sai mẫu, hư hỏng) với Hoàn do khách hàng (không nghe máy, đổi ý, bom hàng).

### Bước 2: Thiết lập bộ lọc rủi ro và xác nhận đơn trước khi đóng gói
  - Chấm điểm rủi ro đơn COD mới: cảnh báo tự động các đơn có SĐT từng hoàn nhiều lần, địa chỉ chung chung, giá trị COD cao bất thường hoặc đặt trùng nhiều đơn.
  - Áp dụng quy trình gọi/nhắn tin ZNS/SMS xác nhận đối với nhóm đơn rủi ro cao hoặc yêu cầu đặt cọc một phần với đơn giá trị lớn.

### Bước 3: Tối ưu tốc độ giao hàng và chăm sóc đơn đang giao
  - Rút ngắn thời gian xác nhận và bàn giao cho hãng VC trong ngày (Same-day Dispatch) vì tỷ lệ nhận hàng giảm mạnh nếu giao sau 4-5 ngày.
  - Gửi tin nhắn ZNS tự động thông báo mã vận đơn và dự kiến ngày giao; theo dõi đơn giao thất bại lần 1 để liên hệ khách hẹn lại lịch giao.

### Bước 4: Kiểm soát gian lận và quay video đồng kiểm hàng hoàn
  - Bố trí khu vực mở hàng hoàn riêng dưới camera độ phân giải cao: quay rõ 6 mặt gói hàng còn nguyên niêm phong trước khi rạch mở kiểm tra.
  - Đối chiếu mã vận đơn, trọng lượng và sản phẩm bên trong với video lúc đóng gói đi để phát hiện ngay trường hợp bị tráo hàng hoặc hư hỏng do vận chuyển.

### Bước 5: Khiếu nại đền bù và tái nhập kho hàng hoàn
  - Lập hồ sơ khiếu nại gửi sàn TMĐT/3PL trong vòng 24-48 giờ nếu phát hiện hàng bị tráo hoặc vỡ hỏng kèm 2 video đi-về.
  - Phân loại hàng hoàn đạt chuẩn để nhập lại kho bán tiếp (Restock), hàng móp vỏ để bán thanh lý/làm quà tặng.

## 6. Công thức, Định mức & Quy tắc kiểm soát

- Tỷ lệ hoàn hàng (RTO Rate) = (Tổng số đơn hoàn trả về / Tổng số đơn đã xuất kho giao) * 100% (tính theo cả số đơn và giá trị COD).
- Chi phí thực tế của 1 đơn hoàn = Cước chiều đi + Cước chiều về + Chi phí vật tư đóng gói + Chi phí nhân công soạn/nhập lại + Hao hụt giá trị hàng hóa.
- Quy tắc 3-6-9 Video Bằng chứng: Camera bàn gói và bàn hoàn phải soi rõ 6 mặt gói hàng, rõ nét mã vận đơn và tem niêm phong, không bị che khuất khung hình.

## 7. Lỗi thường gặp & Checklist nghiệm thu

### Lỗi thực tế cần tránh
- [!] Cố gắng đẩy đi mọi đơn hàng kể cả đơn có dấu hiệu bom hàng rõ ràng để lấy số lượng, dẫn đến lỗ nặng phí ship 2 chiều.
- [!] Bưu tá báo 'khách không nghe máy' nhưng shop không kiểm tra lại khiến đơn bị tự động hoàn về sau 3 lần phát thất bại.
- [!] Mở hàng hoàn trực tiếp không quay video hoặc vứt mất bao bì vận đơn nên bị sàn TMĐT/3PL từ chối đền bù khi mất hàng.

### Checklist đầu ra bắt buộc
- [ ] Báo cáo phân tích tỷ lệ RTO theo kênh bán, sản phẩm, khu vực và nguyên nhân gốc.
- [ ] Bộ quy tắc chấm điểm rủi ro đơn COD và kịch bản xác nhận đơn/giải cứu đơn giao thất bại.
- [ ] Quy trình SOP tiếp nhận, quay video mở kiểm hàng hoàn và lập hồ sơ khiếu nại đền bù.
- [ ] Checklist tối ưu tỷ lệ thanh toán trả trước (Prepaid) để giảm tỷ trọng đơn COD rủi ro.

## 8. Hướng dẫn Cài đặt & Cấu trúc Kho

### Cài đặt trực tiếp vào dự án / công cụ AI
```bash
git clone https://github.com/vbc-official/rtl-return-rto-fraud-prevention.git
```

- **Antigravity Plugin:** chép thư mục này vào `%USERPROFILE%\.gemini\config\plugins\rtl-return-rto-fraud-prevention` (Windows) hoặc `~/.gemini/config/plugins/rtl-return-rto-fraud-prevention` (macOS/Linux).
- **Standalone Skill (Antigravity / Claude Code / Codex / Cursor / Gemini CLI):** chép `skills/rtl-return-rto-fraud-prevention/` vào `.agents/skills/rtl-return-rto-fraud-prevention` hoặc `.claude/skills/rtl-return-rto-fraud-prevention`.

### Cấu trúc tệp trong Repository
```text
rtl-return-rto-fraud-prevention/
├── SKILL.md                              # Hướng dẫn chuẩn cho AI Agent (YAML + 6 mục)
├── skills/rtl-return-rto-fraud-prevention/SKILL.md         # Bản tương thích Plugin/Agents
├── plugin.json                           # Metadata Antigravity Plugin
├── README.md                             # Tài liệu hướng dẫn đầy đủ
└── assets/icon.svg
```

## Giấy phép

MIT License - Copyright (c) 2026 Vietnam Enterprise Community Development Co., Ltd. (VBC).
