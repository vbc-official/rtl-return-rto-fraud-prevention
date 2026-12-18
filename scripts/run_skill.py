#!/usr/bin/env python3
"""Python runner and input validator for rtl-return-rto-fraud-prevention."""

import argparse
import json
import sys
from pathlib import Path
from typing import Any, Dict, List

SKILL_SPEC: Dict[str, Any] = json.loads(r"""{
  "id": "208",
  "slug": "rtl-return-rto-fraud-prevention",
  "title": "Giảm tỷ lệ hoàn hàng (RTO) và kiểm soát gian lận đơn hàng hoàn",
  "description": "Phân tích nguyên nhân hoàn hàng (RTO - Return to Origin), thiết lập bộ lọc chấm điểm rủi ro bom hàng trước khi xuất kho, tối ưu quy trình xác nhận/giao hàng và kiểm soát gian lận tráo hàng hoàn.",
  "category": "Bán lẻ, POS, Kho vận & Chuỗi cung ứng",
  "language": "vi",
  "nd30Compliant": false,
  "inputsRequired": [
    {
      "field": "Dữ liệu đơn hoàn 3 tháng",
      "detail": "Danh sách mã đơn hoàn, lý do hoàn ghi trên hệ thống vận chuyển, khu vực địa lý, nguồn đơn (Ads, Livestream, Sàn) và nhân viên chốt đơn."
    },
    {
      "field": "Lịch sử mua hàng của SĐT",
      "detail": "Tỷ lệ giao thành công/hoàn của số điện thoại khách hàng (lịch sử nội bộ và điểm cảnh báo từ hệ thống POS/3PL)."
    },
    {
      "field": "Thời gian xử lý & giao hàng",
      "detail": "Thời gian từ lúc đặt đơn đến lúc bàn giao VC (SLA đóng gói) và thời gian toàn trình giao hàng."
    },
    {
      "field": "Quy trình quay video",
      "detail": "Hệ thống camera tại bàn đóng gói (Outbound) và bàn mở hàng hoàn (Inbound Return)."
    }
  ],
  "workflowSteps": [
    {
      "stepTitle": "Phân tích và phân loại nguyên nhân hoàn hàng (RTO Analytics)",
      "actions": [
        "Thống kê tỷ lệ RTO theo 4 chiều: Nguồn đơn (TikTok/FB/Web), Nhóm sản phẩm, Đơn vị vận chuyển/Khu vực, và Lý do hoàn.",
        "Phân tách rõ: Hoàn do lỗi vận hành (giao chậm, sai mẫu, hư hỏng) với Hoàn do khách hàng (không nghe máy, đổi ý, bom hàng)."
      ]
    },
    {
      "stepTitle": "Thiết lập bộ lọc rủi ro và xác nhận đơn trước khi đóng gói",
      "actions": [
        "Chấm điểm rủi ro đơn COD mới: cảnh báo tự động các đơn có SĐT từng hoàn nhiều lần, địa chỉ chung chung, giá trị COD cao bất thường hoặc đặt trùng nhiều đơn.",
        "Áp dụng quy trình gọi/nhắn tin ZNS/SMS xác nhận đối với nhóm đơn rủi ro cao hoặc yêu cầu đặt cọc một phần với đơn giá trị lớn."
      ]
    },
    {
      "stepTitle": "Tối ưu tốc độ giao hàng và chăm sóc đơn đang giao",
      "actions": [
        "Rút ngắn thời gian xác nhận và bàn giao cho hãng VC trong ngày (Same-day Dispatch) vì tỷ lệ nhận hàng giảm mạnh nếu giao sau 4-5 ngày.",
        "Gửi tin nhắn ZNS tự động thông báo mã vận đơn và dự kiến ngày giao; theo dõi đơn giao thất bại lần 1 để liên hệ khách hẹn lại lịch giao."
      ]
    },
    {
      "stepTitle": "Kiểm soát gian lận và quay video đồng kiểm hàng hoàn",
      "actions": [
        "Bố trí khu vực mở hàng hoàn riêng dưới camera độ phân giải cao: quay rõ 6 mặt gói hàng còn nguyên niêm phong trước khi rạch mở kiểm tra.",
        "Đối chiếu mã vận đơn, trọng lượng và sản phẩm bên trong với video lúc đóng gói đi để phát hiện ngay trường hợp bị tráo hàng hoặc hư hỏng do vận chuyển."
      ]
    },
    {
      "stepTitle": "Khiếu nại đền bù và tái nhập kho hàng hoàn",
      "actions": [
        "Lập hồ sơ khiếu nại gửi sàn TMĐT/3PL trong vòng 24-48 giờ nếu phát hiện hàng bị tráo hoặc vỡ hỏng kèm 2 video đi-về.",
        "Phân loại hàng hoàn đạt chuẩn để nhập lại kho bán tiếp (Restock), hàng móp vỏ để bán thanh lý/làm quà tặng."
      ]
    }
  ],
  "rules": [
    "Tỷ lệ hoàn hàng (RTO Rate) = (Tổng số đơn hoàn trả về / Tổng số đơn đã xuất kho giao) * 100% (tính theo cả số đơn và giá trị COD).",
    "Chi phí thực tế của 1 đơn hoàn = Cước chiều đi + Cước chiều về + Chi phí vật tư đóng gói + Chi phí nhân công soạn/nhập lại + Hao hụt giá trị hàng hóa.",
    "Quy tắc 3-6-9 Video Bằng chứng: Camera bàn gói và bàn hoàn phải soi rõ 6 mặt gói hàng, rõ nét mã vận đơn và tem niêm phong, không bị che khuất khung hình."
  ],
  "pitfalls": [
    "Cố gắng đẩy đi mọi đơn hàng kể cả đơn có dấu hiệu bom hàng rõ ràng để lấy số lượng, dẫn đến lỗ nặng phí ship 2 chiều.",
    "Bưu tá báo 'khách không nghe máy' nhưng shop không kiểm tra lại khiến đơn bị tự động hoàn về sau 3 lần phát thất bại.",
    "Mở hàng hoàn trực tiếp không quay video hoặc vứt mất bao bì vận đơn nên bị sàn TMĐT/3PL từ chối đền bù khi mất hàng."
  ],
  "checklist": [
    "Báo cáo phân tích tỷ lệ RTO theo kênh bán, sản phẩm, khu vực và nguyên nhân gốc.",
    "Bộ quy tắc chấm điểm rủi ro đơn COD và kịch bản xác nhận đơn/giải cứu đơn giao thất bại.",
    "Quy trình SOP tiếp nhận, quay video mở kiểm hàng hoàn và lập hồ sơ khiếu nại đền bù.",
    "Checklist tối ưu tỷ lệ thanh toán trả trước (Prepaid) để giảm tỷ trọng đơn COD rủi ro."
  ]
}""")


def build_template() -> Dict[str, str]:
    """Create starter JSON keyed by every required field."""
    return {item["field"]: "" for item in SKILL_SPEC["inputsRequired"]}


def validate_payload(payload: Dict[str, Any]) -> Dict[str, Any]:
    """Validate input JSON against required fields."""
    missing: List[str] = []
    present: List[str] = []
    for item in SKILL_SPEC["inputsRequired"]:
        field = item["field"]
        val = payload.get(field)
        if val is None or (isinstance(val, str) and not val.strip()):
            missing.append(field)
        else:
            present.append(field)
    total = len(SKILL_SPEC["inputsRequired"])
    score = round((len(present) / total) * 100, 1) if total else 100.0
    return {
        "skill": SKILL_SPEC["slug"],
        "ready": len(missing) == 0,
        "readinessPercent": score,
        "presentFields": present,
        "missingFields": missing,
    }


def render_runbook(payload: Dict[str, Any]) -> str:
    """Render structured Markdown runbook from supplied inputs."""
    lines = [
        f"# Runbook: [{SKILL_SPEC['id']}] {SKILL_SPEC['title']}",
        f"- Category: {SKILL_SPEC['category']}",
        "",
        "## Provided Inputs",
    ]
    for item in SKILL_SPEC["inputsRequired"]:
        field = item["field"]
        lines.append(f"- **{field}**: {payload.get(field, '<missing>')}")
    lines.append("")
    lines.append("## Workflow Steps")
    for idx, step in enumerate(SKILL_SPEC["workflowSteps"], start=1):
        lines.append(f"{idx}. **{step['stepTitle']}**")
        for act in step["actions"]:
            lines.append(f"   - {act}")
    lines.append("")
    lines.append("## Checklist")
    for chk in SKILL_SPEC["checklist"]:
        lines.append(f"- [ ] {chk}")
    return "\n".join(lines)


def main() -> int:
    parser = argparse.ArgumentParser(description=f"Runner for {SKILL_SPEC['slug']}")
    parser.add_argument("--info", action="store_true")
    parser.add_argument("--checklist", action="store_true")
    parser.add_argument("--template", metavar="FILE")
    parser.add_argument("--validate", metavar="FILE")
    parser.add_argument("--runbook", metavar="FILE")
    args = parser.parse_args()

    if args.template:
        out_path = Path(args.template)
        out_path.write_text(json.dumps(build_template(), indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
        print(f"Wrote starter input template to {out_path}")
        return 0
    if args.validate:
        data = json.loads(Path(args.validate).read_text(encoding="utf-8"))
        report = validate_payload(data)
        print(json.dumps(report, indent=2, ensure_ascii=False))
        return 0 if report["ready"] else 2
    if args.runbook:
        data = json.loads(Path(args.runbook).read_text(encoding="utf-8"))
        print(render_runbook(data))
        return 0
    if args.checklist:
        for idx, chk in enumerate(SKILL_SPEC["checklist"], start=1):
            print(f"{idx}. [ ] {chk}")
        return 0

    print(json.dumps({
        "id": SKILL_SPEC["id"],
        "slug": SKILL_SPEC["slug"],
        "title": SKILL_SPEC["title"],
        "category": SKILL_SPEC["category"],
        "requiredInputCount": len(SKILL_SPEC["inputsRequired"]),
        "workflowStepCount": len(SKILL_SPEC["workflowSteps"]),
    }, indent=2, ensure_ascii=False))
    return 0


if __name__ == "__main__":
    sys.exit(main())
