<#
.SYNOPSIS
PowerShell runner for standalone skill repository rtl-return-rto-fraud-prevention.
#>
[CmdletBinding()]
param(
    [ValidateSet('Info', 'Checklist', 'Template', 'Validate', 'InstallLocal')]
    [string]$Mode = 'Info',
    [string]$Path = '',
    [string]$TargetDir = '.agents/skills/rtl-return-rto-fraud-prevention'
)

$ErrorActionPreference = 'Stop'
$SkillId = '208'
$SkillSlug = 'rtl-return-rto-fraud-prevention'
$RepoUrl = 'https://github.com/vbc-official/rtl-return-rto-fraud-prevention.git'

$RequiredInputs = @(
    @{ Field = 'Dữ liệu đơn hoàn 3 tháng'; Detail = 'Danh sách mã đơn hoàn, lý do hoàn ghi trên hệ thống vận chuyển, khu vực địa lý, nguồn đơn (Ads, Livestream, Sàn) và nhân viên chốt đơn.' },
    @{ Field = 'Lịch sử mua hàng của SĐT'; Detail = 'Tỷ lệ giao thành công/hoàn của số điện thoại khách hàng (lịch sử nội bộ và điểm cảnh báo từ hệ thống POS/3PL).' },
    @{ Field = 'Thời gian xử lý & giao hàng'; Detail = 'Thời gian từ lúc đặt đơn đến lúc bàn giao VC (SLA đóng gói) và thời gian toàn trình giao hàng.' },
    @{ Field = 'Quy trình quay video'; Detail = 'Hệ thống camera tại bàn đóng gói (Outbound) và bàn mở hàng hoàn (Inbound Return).' }
)
$Checklist = @(
    'Báo cáo phân tích tỷ lệ RTO theo kênh bán, sản phẩm, khu vực và nguyên nhân gốc.',
    'Bộ quy tắc chấm điểm rủi ro đơn COD và kịch bản xác nhận đơn/giải cứu đơn giao thất bại.',
    'Quy trình SOP tiếp nhận, quay video mở kiểm hàng hoàn và lập hồ sơ khiếu nại đền bù.',
    'Checklist tối ưu tỷ lệ thanh toán trả trước (Prepaid) để giảm tỷ trọng đơn COD rủi ro.'
)

switch ($Mode) {
    'Info' {
        [PSCustomObject]@{
            Id = $SkillId
            Slug = $SkillSlug
            Title = 'Giảm tỷ lệ hoàn hàng (RTO) và kiểm soát gian lận đơn hàng hoàn'
            Category = 'Bán lẻ, POS, Kho vận & Chuỗi cung ứng'
            RequiredInputs = $RequiredInputs.Count
            ChecklistItems = $Checklist.Count
            CloneCommand = "git clone $RepoUrl $TargetDir"
        } | Format-List
    }
    'Checklist' {
        for ($i = 0; $i -lt $Checklist.Count; $i++) {
            Write-Output ("{0}. [ ] {1}" -f ($i + 1), $Checklist[$i])
        }
    }
    'Template' {
        $outPath = if ($Path) { $Path } else { "$SkillSlug-input.json" }
        $tpl = [ordered]@{}
        foreach ($item in $RequiredInputs) { $tpl[$item.Field] = '' }
        $tpl | ConvertTo-Json -Depth 4 | Set-Content -Path $outPath -Encoding UTF8
        Write-Output "Created template at $outPath"
    }
    'Validate' {
        if (-not $Path -or -not (Test-Path $Path)) { throw "Provide an existing JSON file via -Path." }
        $payload = Get-Content -Path $Path -Raw -Encoding UTF8 | ConvertFrom-Json
        $missing = @()
        $present = @()
        foreach ($item in $RequiredInputs) {
            $f = $item.Field
            $val = $payload.$f
            if ($null -eq $val -or [string]::IsNullOrWhiteSpace([string]$val)) { $missing += $f } else { $present += $f }
        }
        [PSCustomObject]@{ Skill = $SkillSlug; Ready = ($missing.Count -eq 0); Present = $present; Missing = $missing } | ConvertTo-Json -Depth 4
        if ($missing.Count -gt 0) { exit 2 }
    }
    'InstallLocal' {
        git clone $RepoUrl $TargetDir
    }
}
