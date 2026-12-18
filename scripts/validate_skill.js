#!/usr/bin/env node
"use strict";

const fs = require("fs");
const path = require("path");

const SKILL_SPEC = {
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
};

function buildTemplate() {
  const tpl = {};
  for (const item of SKILL_SPEC.inputsRequired) {
    tpl[item.field] = "";
  }
  return tpl;
}

function validateInput(payload) {
  const present = [];
  const missing = [];
  for (const item of SKILL_SPEC.inputsRequired) {
    const val = payload[item.field];
    if (val === undefined || val === null || String(val).trim() === "") missing.push(item.field);
    else present.push(item.field);
  }
  const total = SKILL_SPEC.inputsRequired.length;
  const score = total > 0 ? Math.round((present.length / total) * 1000) / 10 : 100;
  return { slug: SKILL_SPEC.slug, ready: missing.length === 0, readinessPercent: score, presentFields: present, missingFields: missing };
}

function renderFullPlaybook(payload) {
  const val = validateInput(payload || {});
  const out = [
    `# Playbook: [${SKILL_SPEC.id}] ${SKILL_SPEC.title}`,
    `Ready: ${val.ready} (${val.readinessPercent}%)`,
    "",
    "## Steps",
  ];
  SKILL_SPEC.workflowSteps.forEach((s, i) => {
    out.push(`${i + 1}. ${s.stepTitle}`);
    s.actions.forEach((a) => out.push(`   - ${a}`));
  });
  out.push("", "## Rules");
  SKILL_SPEC.rules.forEach((r) => out.push(`- ${r}`));
  return out.join("\n");
}

function main() {
  const args = process.argv.slice(2);
  const tplIdx = args.indexOf("--template");
  if (tplIdx !== -1 && args[tplIdx + 1]) {
    const target = path.resolve(args[tplIdx + 1]);
    fs.writeFileSync(target, JSON.stringify(buildTemplate(), null, 2) + "\n", "utf8");
    console.log("Created template:", target);
    return;
  }
  const valIdx = args.indexOf("--validate");
  if (valIdx !== -1 && args[valIdx + 1]) {
    const result = validateInput(JSON.parse(fs.readFileSync(path.resolve(args[valIdx + 1]), "utf8")));
    console.log(JSON.stringify(result, null, 2));
    if (!result.ready) process.exitCode = 2;
    return;
  }
  if (args.includes("--checklist")) {
    SKILL_SPEC.checklist.forEach((item, i) => console.log(`${i + 1}. [ ] ${item}`));
    return;
  }
  console.log(JSON.stringify({
    id: SKILL_SPEC.id,
    slug: SKILL_SPEC.slug,
    title: SKILL_SPEC.title,
    category: SKILL_SPEC.category,
    requiredFields: SKILL_SPEC.inputsRequired.map((x) => x.field),
  }, null, 2));
}

if (require.main === module) {
  main();
}

module.exports = { SKILL_SPEC, buildTemplate, validateInput };
