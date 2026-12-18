#!/usr/bin/env bash
set -euo pipefail

SKILL_ID="208"
SKILL_SLUG="rtl-return-rto-fraud-prevention"
REPO_URL="https://github.com/vbc-official/rtl-return-rto-fraud-prevention.git"
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

show_help() {
  cat <<EOF
Usage: bash scripts/quickstart.sh [--info | --inputs | --checklist | --template FILE | --validate FILE | --install DIR]
Skill: [${SKILL_ID}] ${SKILL_SLUG}
EOF
}

show_info() {
  printf 'Skill ID: %s\n' "${SKILL_ID}"
  printf 'Slug:     %s\n' "${SKILL_SLUG}"
  printf 'Repo:     %s\n' "${REPO_URL}"
}

show_inputs() {
  printf 'Required inputs for %s:\n' "${SKILL_SLUG}"
  printf '  - %s: %s\n' "Dữ liệu đơn hoàn 3 tháng" "Danh sách mã đơn hoàn, lý do hoàn ghi trên hệ thống vận chuyển, khu vực địa lý, nguồn đơn (Ads, Livestream, Sàn) và nhân viên chốt đơn."
  printf '  - %s: %s\n' "Lịch sử mua hàng của SĐT" "Tỷ lệ giao thành công/hoàn của số điện thoại khách hàng (lịch sử nội bộ và điểm cảnh báo từ hệ thống POS/3PL)."
  printf '  - %s: %s\n' "Thời gian xử lý & giao hàng" "Thời gian từ lúc đặt đơn đến lúc bàn giao VC (SLA đóng gói) và thời gian toàn trình giao hàng."
  printf '  - %s: %s\n' "Quy trình quay video" "Hệ thống camera tại bàn đóng gói (Outbound) và bàn mở hàng hoàn (Inbound Return)."
}

show_checklist() {
  printf 'Verification checklist for %s:\n' "${SKILL_SLUG}"
  printf '%s\n' "1. [ ] Báo cáo phân tích tỷ lệ RTO theo kênh bán, sản phẩm, khu vực và nguyên nhân gốc."
  printf '%s\n' "2. [ ] Bộ quy tắc chấm điểm rủi ro đơn COD và kịch bản xác nhận đơn/giải cứu đơn giao thất bại."
  printf '%s\n' "3. [ ] Quy trình SOP tiếp nhận, quay video mở kiểm hàng hoàn và lập hồ sơ khiếu nại đền bù."
  printf '%s\n' "4. [ ] Checklist tối ưu tỷ lệ thanh toán trả trước (Prepaid) để giảm tỷ trọng đơn COD rủi ro."
}

MODE="${1:---info}"
case "${MODE}" in
  --help|-h) show_help ;;
  --info) show_info ;;
  --inputs) show_inputs ;;
  --checklist) show_checklist ;;
  --template)
    OUT_FILE="${2:-input-template.json}"
    if command -v python >/dev/null 2>&1; then python "${SCRIPT_DIR}/run_skill.py" --template "${OUT_FILE}"; else node "${SCRIPT_DIR}/validate_skill.js" --template "${OUT_FILE}"; fi
    ;;
  --validate)
    IN_FILE="${2:?Missing input JSON file path}"
    if command -v python >/dev/null 2>&1; then python "${SCRIPT_DIR}/run_skill.py" --validate "${IN_FILE}"; else node "${SCRIPT_DIR}/validate_skill.js" --validate "${IN_FILE}"; fi
    ;;
  --install)
    TARGET_DIR="${2:-.agents/skills/${SKILL_SLUG}}"
    git clone "${REPO_URL}" "${TARGET_DIR}"
    ;;
  *)
    show_help
    exit 1
    ;;
esac
