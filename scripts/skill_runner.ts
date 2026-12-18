import fs from "node:fs";
import path from "node:path";

export interface SkillInputSpec {
  field: string;
  detail: string;
}

export interface WorkflowStepSpec {
  stepTitle: string;
  actions: string[];
}

export interface SkillSpecification {
  id: string;
  slug: string;
  title: string;
  description: string;
  category: string;
  language: string;
  inputsRequired: SkillInputSpec[];
  workflowSteps: WorkflowStepSpec[];
  rules: string[];
  pitfalls: string[];
  checklist: string[];
}

export interface ValidationSummary {
  slug: string;
  ready: boolean;
  readinessPercent: number;
  presentFields: string[];
  missingFields: string[];
}

export const SKILL_SPEC: SkillSpecification = {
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

export function createInputTemplate(): Record<string, string> {
  const template: Record<string, string> = {};
  for (const item of SKILL_SPEC.inputsRequired) {
    template[item.field] = "";
  }
  return template;
}

export function validateSkillInput(payload: Record<string, unknown>): ValidationSummary {
  const presentFields: string[] = [];
  const missingFields: string[] = [];
  for (const item of SKILL_SPEC.inputsRequired) {
    const raw = payload[item.field];
    const hasValue = raw !== undefined && raw !== null && String(raw).trim().length > 0;
    if (hasValue) presentFields.push(item.field);
    else missingFields.push(item.field);
  }
  const total = SKILL_SPEC.inputsRequired.length;
  const readinessPercent = total > 0 ? Math.round((presentFields.length / total) * 1000) / 10 : 100;
  return { slug: SKILL_SPEC.slug, ready: missingFields.length === 0, readinessPercent, presentFields, missingFields };
}

function runCli(): void {
  const args = process.argv.slice(2);
  if (args.includes("--checklist")) {
    console.log(SKILL_SPEC.checklist.map((item, idx) => `${idx + 1}. [ ] ${item}`).join("\n"));
    return;
  }
  const tplIdx = args.indexOf("--template");
  if (tplIdx !== -1 && args[tplIdx + 1]) {
    const outPath = path.resolve(args[tplIdx + 1]);
    fs.writeFileSync(outPath, JSON.stringify(createInputTemplate(), null, 2) + "\n", "utf8");
    console.log("Wrote template:", outPath);
    return;
  }
  const valIdx = args.indexOf("--validate");
  if (valIdx !== -1 && args[valIdx + 1]) {
    const parsed = JSON.parse(fs.readFileSync(path.resolve(args[valIdx + 1]), "utf8")) as Record<string, unknown>;
    const result = validateSkillInput(parsed);
    console.log(JSON.stringify(result, null, 2));
    if (!result.ready) process.exitCode = 2;
    return;
  }
  console.log(JSON.stringify({
    id: SKILL_SPEC.id,
    slug: SKILL_SPEC.slug,
    title: SKILL_SPEC.title,
    category: SKILL_SPEC.category,
    inputs: SKILL_SPEC.inputsRequired.map((x) => x.field),
  }, null, 2));
}

if (process.argv[1] && process.argv[1].endsWith("skill_runner.ts")) {
  runCli();
}
