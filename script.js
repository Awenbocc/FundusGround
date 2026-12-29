(function () {
  "use strict";

  // Optional backend endpoint when deployed on https://www.med-vqa.com/FundusGround
  // Leave empty to use client-side summary generation + email submission.
  const FUNDUSGROUND_SUBMIT_ENDPOINT = "";
  const CONTACT_EMAIL = "wangxingyue2023@mail.sustech.edu.cn";

  const VQA_SAMPLES = {
    open: {
      json: {
        label: "Diabetic Retinopathy",
        fovea_center: [392, 471],
        optic_disc: [182, 420, 332, 570],
        lesions: [
          { type: "Hard Exudates", regions: ["Inner Temporal", "Central Macula"] }
        ]
      },
      en: {
        question: "What abnormalities are present in the fundus image?",
        answer: "Small hard exudates are visible, mainly located around the macular region.",
        evidence: [
          { lesion: "Hard Exudates", regions: ["Inner Temporal", "Central Macula"] }
        ],
        rationale: "Bright yellow-white deposits with sharp margins are observed in the Inner Temporal subregion and Central Macula, consistent with hard exudates."
      },
      zh: {
        question: "该眼底图像中存在哪些异常病变？",
        answer: "可见少量硬性渗出物，主要分布在黄斑区周围。",
        evidence: [
          { lesion: "硬性渗出 (Hard Exudates)", regions: ["内环颞侧 (Inner Temporal)", "黄斑中心 (Central Macula)"] }
        ],
        rationale: "在内环颞侧与黄斑中心区域可见边界清晰的亮黄白色沉积物，符合硬性渗出病变特征。"
      }
    },
    closed: {
      json: {
        label: "Diabetic Retinopathy",
        fovea_center: [392, 471],
        optic_disc: [182, 420, 332, 570],
        lesions: [
          { type: "Soft Exudates", regions: ["Inner Nasal", "Outer Nasal"] }
        ]
      },
      en: {
        question: "Does this fundus image show signs of atrophy?",
        answer: "No",
        evidence: [
          { lesion: "Soft Exudates", regions: ["Inner Nasal", "Outer Nasal"] }
        ],
        rationale: "Only soft exudates are present in the Inner Nasal and Outer Nasal subregions; no chorioretinal atrophy is detected across any ETDRS region."
      },
      zh: {
        question: "该眼底图像中是否显示萎缩（Atrophy）征象？",
        answer: "否 (No)",
        evidence: [
          { lesion: "软性渗出 (Soft Exudates)", regions: ["内环鼻侧 (Inner Nasal)", "外环鼻侧 (Outer Nasal)"] }
        ],
        rationale: "图像仅在内环鼻侧与外环鼻侧存在软性渗出，ETDRS 各分区内均未检出脉络膜视网膜萎缩区域。"
      }
    },
    single: {
      json: {
        label: "Diabetic Retinopathy (Moderate NPDR)",
        fovea_center: [405, 462],
        optic_disc: [195, 412, 340, 558],
        lesions: [
          { type: "Microaneurysms", regions: ["Peripheral Inferior", "Outer Temporal"] },
          { type: "Hard Exudates", regions: ["Peripheral Inferior"] }
        ]
      },
      en: {
        question: "What is the retinopathy severity grade? A) 0  B) 1  C) 2  D) 3",
        answer: "C",
        evidence: [
          { lesion: "Microaneurysms", regions: ["Peripheral Inferior", "Outer Temporal"] },
          { lesion: "Hard Exudates", regions: ["Peripheral Inferior"] }
        ],
        rationale: "Microaneurysms appear in the Peripheral Inferior and Outer Temporal regions, while hard exudates are present in the Peripheral Inferior region, supporting moderate NPDR (grade 2)."
      },
      zh: {
        question: "该眼底图像的视网膜病变分级为？ A) 0  B) 1  C) 2  D) 3",
        answer: "C",
        evidence: [
          { lesion: "微动脉瘤 (Microaneurysms)", regions: ["周边下方 (Peripheral Inferior)", "外环颞侧 (Outer Temporal)"] },
          { lesion: "硬性渗出 (Hard Exudates)", regions: ["周边下方 (Peripheral Inferior)"] }
        ],
        rationale: "微动脉瘤分布于周边下方及外环颞侧区域，硬性渗出分布于周边下方区域，符合中度非增殖性糖尿病视网膜病变（2级）。"
      }
    },
    multi: {
      json: {
        label: "Diabetic Retinopathy",
        fovea_center: [392, 471],
        optic_disc: [182, 420, 332, 570],
        lesions: [
          { type: "Microaneurysms", regions: ["Inner Superior", "Central Macula"] }
        ]
      },
      en: {
        question: "Which regions contain microaneurysms? A) Inner Superior  B) Central Macula  C) Inner Temporal  D) Outer Superior",
        answer: "A, B",
        evidence: [
          { lesion: "Microaneurysms", regions: ["Inner Superior", "Central Macula"] }
        ],
        rationale: "Microaneurysms are projected onto both the Inner Superior subregion and the Central Macula on the ETDRS grid."
      },
      zh: {
        question: "哪些区域包含微动脉瘤？ A) 内环上方  B) 黄斑中心  C) 内环颞侧  D) 外环上方",
        answer: "A, B",
        evidence: [
          { lesion: "微动脉瘤 (Microaneurysms)", regions: ["内环上方 (Inner Superior)", "黄斑中心 (Central Macula)"] }
        ],
        rationale: "在 ETDRS 网格映射下，微动脉瘤病灶分布于内环上方及黄斑中心区域。"
      }
    },
    spatial: {
      json: {
        label: "Diabetic Retinopathy",
        fovea_center: [392, 471],
        optic_disc: [182, 420, 332, 570],
        lesions: [
          { type: "Hard Exudate", bbox: [152, 241, 161, 249], regions: ["Inner Temporal"] }
        ]
      },
      en: {
        question: "Which lesion types are present within the bounding box [152, 241, 161, 249]?",
        answer: "Hard Exudate",
        evidence: [
          { lesion: "Hard Exudate", regions: ["Inner Temporal"] }
        ],
        rationale: "The specified bounding box lies in the Inner Temporal region near the macula and contains bright yellow-white deposits with sharp margins."
      },
      zh: {
        question: "边界框 [152, 241, 161, 249] 内包含哪种病变类型？",
        answer: "硬性渗出 (Hard Exudate)",
        evidence: [
          { lesion: "硬性渗出 (Hard Exudate)", regions: ["内环颞侧 (Inner Temporal)"] }
        ],
        rationale: "该边界框位于靠近黄斑区的内环颞侧区域，内部可见边缘锐利的亮黄白色硬性渗出病灶。"
      }
    }
  };

  const I18N = {
    en: {
      nav_overview: "Overview",
      nav_construction: "Construction",
      nav_statistics: "Statistics",
      nav_samples: "VQA Formats",
      nav_access: "Access",
      nav_apply: "Request Access",
      overview_heading: "Overview",
      metric_types: "lesion types",
      metric_formats: "question formats",
      paper_note: "The paper describes an earlier version with 72,706 questions in four formats; this page describes v2.",
      hero_badge: "v2 (In Iteration) · Open Benchmark Dataset · med-vqa.com/FundusGround",
      hero_subtitle: "A Lesion-Grounded and Explainable Retinal Fundus Visual Question Answering Dataset",
      hero_desc: "FundusGround provides explicit lesion-type and standardized ETDRS anatomical-location grounding for retinal fundus VQA. Built from 10 ophthalmic datasets, it pairs 10,719 fundus images and 15,595 expert-reviewed lesion annotations with 84,524 structured question–answer–rationale triplets across five task formats.",
      ver_tag: "Version Notice",
      ver_notice: "Current version is v2, and the dataset is still undergoing active iteration.",
      hero_cta_apply: "Request Dataset Access",
      hero_cta_stats: "View Dataset Statistics",
      metric_images: "Fundus Images",
      metric_images_sub: "10 ophthalmic sources · 7 categories",
      metric_lesions: "Annotated Lesions",
      metric_lesions_sub: "14 lesion & abnormality types",
      metric_qa: "VQA Triplets",
      metric_qa_sub: "5 formats with clinical rationale",
      metric_grid: "Anatomical Grid",
      metric_grid_sub: "Macula, Inner, Outer & Peripheral",
      overview_title: "Dataset Highlights",
      overview_lead: "Designed to reflect real-world ophthalmic reading workflows with structured, verifiable visual evidence.",
      hl1_tag: "Standardized Anatomy",
      hl1_title: "ETDRS Spatial Grounding",
      hl1_desc: "Every fundus image is aligned via foveal center and optic disc landmarks to establish a macula-centered Early Treatment Diabetic Retinopathy Study (ETDRS) coordinate system covering the central macula, inner ring, outer ring, and near-peripheral retina across four quadrants (Superior, Inferior, Nasal, Temporal).",
      hl2_tag: "Structured Evidence",
      hl2_title: "Fine-Grained Lesion Ontology",
      hl2_desc: "Heterogeneous labels from 10 source datasets are unified into 14 clinically meaningful lesion and abnormality classes spanning vascular lesions, exudative lesions, structural lesions, and ocular abnormalities, all reviewed by experienced ophthalmologists.",
      hl3_tag: "Rigorous Splits",
      hl3_title: "In-Distribution & External Validation",
      hl3_desc: "Eight datasets are pooled into primary Train (64,011) and Test (11,779) splits, while ORIGA and IDRiD are reserved exclusively as an External Validation set (8,734) with zero image or question overlap for cross-dataset generalization evaluation.",
      construct_title: "Three-Stage Data Construction",
      construct_lead: "From multi-source clinical unification to ophthalmologist-verified VQA triplets.",
      step1_title: "Anatomical Alignment & ETDRS Partitioning",
      step1_desc: "10,719 images are collected across 10 datasets (IDRiD, Retinal-Lesions, FGADR, Kaggle Cataract, PALM, in-house PM, HPMI, ADAM, ORIGA, REFUGE). Fovea and optic disc landmarks are detected, manually refined, and used to partition each image into standardized ETDRS regions.",
      step2_title: "Lesion Annotation & Region Projection",
      step2_desc: "Segmentation masks and bounding boxes are unified into a common lesion ontology and projected onto overlapping ETDRS subregions. Experienced ophthalmologists review borderline and overlapping lesions to ensure clinical consistency.",
      step3_title: "Human-AI Collaborative VQA & Filtering",
      step3_desc: "Candidate questions and rationales are generated from structured lesion JSON across five formats, then screened through rule-based validation, model-assisted clinical plausibility filtering, and final ophthalmologist review.",
      construct_fig_cap: "Overview of the three-stage dataset construction pipeline: (1) anatomical alignment and ETDRS partitioning, (2) fine-grained lesion annotation and region mapping, and (3) multi-type VQA construction with quality control. (Click image to enlarge)",
      stats_title: "Dataset Statistics",
      stats_lead: "Comprehensive breakdown of disease categories, lesion types, ETDRS spatial distribution, and official splits.",
      stats_fig_cap: "(a) Disease category distribution across 10,719 fundus images; (b) Lesion type distribution across 15,595 instances; (c) Region-wise lesion counts across the ETDRS grid and near-peripheral quadrants. (Click image to enlarge)",
      table1_title: "VQA Question Distribution & Splits",
      table1_note: "84,524 Total Pairs",
      col_qtype: "Question Type",
      col_extval: "External Val",
      col_overall: "Overall",
      col_total: "Total",
      qt_multi: "Multi-choice",
      qt_single: "Single-choice",
      qt_closed: "Closed-ended",
      qt_open: "Open-ended",
      qt_spatial: "Spatial-referring",
      table2_title: "Disease Categories & Source Datasets",
      table2_note: "10,719 Images",
      col_disease: "Condition",
      col_count: "Images",
      col_share: "Share",
      col_sources: "Source Datasets",
      table2_footnote: "* IDRiD and ORIGA are held out exclusively for the External Validation split.",
      samples_title: "Five VQA Formats & Structured Evidence",
      samples_lead: "Select a question format to inspect how answers are grounded in lesion types and ETDRS regions.",
      json_title: "Structured Lesion Annotation (JSON)",
      access_tag: "Academic & Research Release",
      access_title: "Request Access to FundusGround",
      access_desc: "FundusGround is available for non-commercial academic and clinical research. Submit the application form below to request access to the full dataset package.",
      access_item1: "10,719 Retinal Fundus Images & 84,524 VQA Triplets",
      access_item2: "Official Train / Test Splits & External Validation Set (ORIGA & IDRiD)",
      access_item3: "Structured Lesion & ETDRS Coordinate Annotations (JSON)",
      access_open_btn: "Open Application Window",
      preview_win_title: "Dataset Access Application",
      preview_f1: "Applicant Name & Email",
      preview_f2: "Institution & Country / Region",
      preview_f3: "Full Dataset Package",
      preview_f4: "Research Purpose & Terms",
      required_badge: "Required",
      custom_badge: "Full Release",
      preview_btn: "Fill Out Request Form →",
      footer_note: "For dataset inquiries and access support, contact: wangxingyue2023@mail.sustech.edu.cn",
      footer_license: "For non-commercial academic & medical research use only.",
      modal_title: "FundusGround Dataset Access Request",
      modal_subtitle: "Please provide your details to request access. Requests are sent to wangxingyue2023@mail.sustech.edu.cn.",
      lbl_name: "Full Name",
      lbl_email: "Institutional Email",
      lbl_org: "Institution / Affiliation",
      lbl_region: "Country / Region",
      lbl_role: "Position / Role",
      lbl_homepage: "Lab / Personal Homepage (Optional)",
      role_faculty: "Faculty / Principal Investigator",
      role_researcher: "Researcher / Postdoc",
      role_student: "PhD / Master Student",
      role_clinician: "Clinician / Ophthalmologist",
      role_industry: "Industry R&D",
      role_other: "Other",
      lbl_scope: "Requested Dataset",
      scope_full_t: "Full FundusGround Dataset",
      scope_full_d: "10,719 images, 84,524 VQA pairs & all annotations",
      lbl_purpose: "Intended Research Purpose & Requirements",
      lbl_terms: "I confirm that the requested dataset will be used strictly for non-commercial academic/clinical research, will not be redistributed without permission, and will respect the licenses of all underlying source datasets.",
      btn_cancel: "Cancel",
      btn_submit: "Submit Request",
      success_title: "Application Prepared",
      success_desc: "Your dataset access request has been generated. Please send it via email to wangxingyue2023@mail.sustech.edu.cn or copy the summary below.",
      receipt_id: "Request ID:",
      receipt_to: "Send to:",
      btn_mailto: "Send via Email App",
      btn_copy: "Copy Summary",
      btn_download: "Download JSON",
      btn_new: "New Request"
    },
    zh: {
      nav_overview: "数据集概览",
      nav_construction: "构建流程",
      nav_statistics: "数据统计",
      nav_samples: "问答格式",
      nav_access: "申请获取",
      nav_apply: "申请使用",
      overview_heading: "概述",
      metric_types: "病灶类别",
      metric_formats: "问答形式",
      paper_note: "论文描述的是较早版本（72,706 个问题、4 种问答形式）；本页介绍的是 v2。",
      hero_badge: "v2（持续迭代中）· 开放眼科视觉问答数据集 · med-vqa.com/FundusGround",
      hero_subtitle: "面向病灶循证与解剖定位的眼底图像视觉问答数据集",
      hero_desc: "FundusGround 为眼底视觉问答（VQA）提供显式的病灶类别与标准化 ETDRS 解剖位置证据。数据集整合自 10 个眼科数据源，共包含 10,719 张眼底图像、15,595 条经专家复核的病灶标注，以及覆盖 5 种任务格式的 84,524 组“问题-答案-推理依据”三元组。",
      ver_tag: "版本说明",
      ver_notice: "当前版本为 v2，整体数据集仍在持续迭代与完善中。",
      hero_cta_apply: "申请数据集使用权限",
      hero_cta_stats: "查看数据统计",
      metric_images: "眼底图像",
      metric_images_sub: "10 个眼科数据源 · 7 类临床状态",
      metric_lesions: "精细病灶标注",
      metric_lesions_sub: "14 种病灶与异常类别",
      metric_qa: "VQA 问答对",
      metric_qa_sub: "5 种问答形式并附推理依据",
      metric_grid: "解剖坐标网格",
      metric_grid_sub: "黄斑中心、内环、外环与周边区",
      overview_title: "数据集核心特色",
      overview_lead: "模拟临床眼科阅片流程构建，为每个问答样本提供结构化、可核验的视觉证据。",
      hl1_tag: "标准解剖分区",
      hl1_title: "ETDRS 空间定位映射",
      hl1_desc: "每张眼底图像均通过黄斑中心凹与视盘定位进行坐标对齐，建立以黄斑为中心的早期糖尿病视网膜病变研究（ETDRS）标准分区体系，涵盖黄斑中心、内环、外环及近周边区域的四个象限（上方、下方、鼻侧、颞侧）。",
      hl2_tag: "结构化病灶证据",
      hl2_title: "多类别细粒度病灶体系",
      hl2_desc: "将来自 10 个公开及自建数据集的异构标签统一为 14 类临床病灶与异常（涵盖血管病变、渗出病变、结构病变与其他眼底异常），并由经验丰富的眼科医生完成复核校准。",
      hl3_tag: "严谨数据划分",
      hl3_title: "分布内测试与外部独立验证",
      hl3_desc: "将 8 个数据源合并划分为训练集（64,011）与测试集（11,779），同时将 ORIGA 与 IDRiD 完整保留为外部验证集（8,734），确保零图像与零问题重叠，用于评测跨数据集泛化能力。",
      construct_title: "三阶段数据构建流程",
      construct_lead: "从多源数据标准化对齐，到眼科医生审校的高质量 VQA 构建。",
      step1_title: "图像预处理与 ETDRS 解剖对齐",
      step1_desc: "整合 10 个数据源共 10,719 张眼底图像（IDRiD、Retinal-Lesions、FGADR、Kaggle Cataract、PALM、自建高度近视/病理性近视、HPMI、ADAM、ORIGA、REFUGE），定位并人工复核中心凹与视盘标志点，划分标准 ETDRS 分区。",
      step2_title: "细粒度病灶标注与分区投影",
      step2_desc: "将像素级分割掩码与边界框标注映射至统一病灶本体，并投影至对应的 ETDRS 子区域；眼科医生对跨区域及边界模糊病灶进行复核与修正。",
      step3_title: "人机协同问答生成与多级质控",
      step3_desc: "基于结构化病灶 JSON 生成五类格式问答及推理依据，再依次通过规则校验、大模型临床合理性初筛与眼科医生终审，确保问答严谨可靠。",
      construct_fig_cap: "三阶段数据集构建流程总览：（1）解剖标志点对齐与 ETDRS 分区；（2）细粒度病灶标注与空间映射；（3）多类型 VQA 构建与多级质控。（点击图片可放大）",
      stats_title: "数据集统计信息",
      stats_lead: "疾病类别分布、病灶类型数量、ETDRS 空间分布及官方划分明细。",
      stats_fig_cap: "(a) 10,719 张眼底图像的疾病类别分布；(b) 15,595 条病灶标注的类别分布；(c) 基于 ETDRS 网格与近周边象限的区域病灶统计。（点击图片可放大）",
      table1_title: "VQA 问题类型与数据集划分",
      table1_note: "共 84,524 组问答",
      col_qtype: "问题类型",
      col_extval: "外部验证集",
      col_overall: "总计",
      col_total: "合计",
      qt_multi: "多选题 (Multi-choice)",
      qt_single: "单选题 (Single-choice)",
      qt_closed: "封闭式是非题 (Closed-ended)",
      qt_open: "开放式问答 (Open-ended)",
      qt_spatial: "空间指代问答 (Spatial-referring)",
      table2_title: "疾病分布与数据来源",
      table2_note: "共 10,719 张图像",
      col_disease: "疾病 / 类别",
      col_count: "图像数量",
      col_share: "占比",
      col_sources: "来源数据集",
      table2_footnote: "* IDRiD 与 ORIGA 仅用于外部独立验证集（External Val），不参与训练划分。",
      samples_title: "五类问答格式与结构化证据示例",
      samples_lead: "切换不同问题类型，查看答案如何与病灶类型及 ETDRS 解剖区域绑定。",
      json_title: "结构化病灶标注示例 (JSON)",
      access_tag: "学术研究开放获取",
      access_title: "申请使用 FundusGround 数据集",
      access_desc: "FundusGround 面向非商业学术与临床研究开放。请通过下方申请窗口提交个人信息与研究用途，申请完整数据集使用权限。",
      access_item1: "10,719 张眼底图像与 84,524 组 VQA 问答数据",
      access_item2: "官方训练集 / 测试集与外部独立验证集（ORIGA & IDRiD）",
      access_item3: "结构化病灶类型与 ETDRS 空间区域标注（JSON）",
      access_open_btn: "打开申请窗口",
      preview_win_title: "数据集使用申请窗口",
      preview_f1: "申请人姓名与邮箱",
      preview_f2: "所属机构与国家/地区",
      preview_f3: "完整数据集申请",
      preview_f4: "研究用途与合规承诺",
      required_badge: "必填",
      custom_badge: "完整版",
      preview_btn: "填写申请表 →",
      footer_note: "数据集咨询与权限支持请联系：wangxingyue2023@mail.sustech.edu.cn",
      footer_license: "仅限非商业学术研究与医学科研使用。",
      modal_title: "FundusGround 数据集使用申请",
      modal_subtitle: "请填写您的基本信息与研究用途，申请将发送至 wangxingyue2023@mail.sustech.edu.cn。",
      lbl_name: "申请人姓名",
      lbl_email: "机构邮箱",
      lbl_org: "所属机构 / 单位",
      lbl_region: "国家 / 地区",
      lbl_role: "身份 / 职位",
      lbl_homepage: "课题组或个人主页（选填）",
      role_faculty: "教师 / 研究员 (PI)",
      role_researcher: "博士后 / 科研人员",
      role_student: "博士 / 硕士研究生",
      role_clinician: "临床医生 / 眼科医师",
      role_industry: "企业研发人员",
      role_other: "其他",
      lbl_scope: "申请数据集",
      scope_full_t: "完整 FundusGround 数据集",
      scope_full_d: "包含 10,719 张图像、84,524 组 VQA 及全部标注",
      lbl_purpose: "使用目的与具体需求说明",
      lbl_terms: "我承诺所申请的数据集仅用于非商业学术或临床科研，未经许可不向第三方分发，并严格遵守各原始数据源的授权协议。",
      btn_cancel: "取消",
      btn_submit: "提交申请",
      success_title: "申请信息已生成",
      success_desc: "您的申请单已整理完成，请点击下方按钮发送邮件至 wangxingyue2023@mail.sustech.edu.cn，或复制/下载申请摘要。",
      receipt_id: "申请编号：",
      receipt_to: "收件邮箱：",
      btn_mailto: "通过邮件发送申请",
      btn_copy: "复制申请摘要",
      btn_download: "下载 JSON",
      btn_new: "重新填写"
    }
  };

  let currentLang = "en";
  let currentFormat = "open";
  let latestPayload = null;

  function renderSample() {
    const sample = VQA_SAMPLES[currentFormat];
    const data = sample?.[currentLang];
    const container = document.getElementById("sampleDisplay");
    const jsonCode = document.getElementById("sampleJsonCode");
    if (!container || !data) return;

    const labels = currentLang === "zh"
      ? { q: "问", a: "答", e: "证据", r: "推理", lesion: "病灶：", loc: "分布区域：" }
      : { q: "Q", a: "A", e: "Evid", r: "Why", lesion: "Lesion: ", loc: "Regions: " };

    const evidenceHtml = (data.evidence || [])
      .map((item) => `
        <div class="qa-evidence-item">
          <span class="meta-chip">${labels.lesion}${escapeHtml(item.lesion)}</span>
          <span class="evid-arrow" aria-hidden="true">→</span>
          <span class="meta-chip meta-chip-loc">${labels.loc}${escapeHtml(item.regions.join(", "))}</span>
        </div>
      `)
      .join("");

    container.innerHTML = `
      <div class="qa-row">
        <span class="qa-pill qa-q">${labels.q}</span>
        <div class="qa-text"><strong>${escapeHtml(data.question)}</strong></div>
      </div>
      <div class="qa-row">
        <span class="qa-pill qa-a">${labels.a}</span>
        <div class="qa-text">${escapeHtml(data.answer)}</div>
      </div>
      <div class="qa-row">
        <span class="qa-pill qa-e">${labels.e}</span>
        <div class="qa-text">
          <div class="qa-evidence-list">${evidenceHtml}</div>
        </div>
      </div>
      <div class="qa-row">
        <span class="qa-pill qa-r">${labels.r}</span>
        <div class="qa-text">${escapeHtml(data.rationale)}</div>
      </div>
    `;

    if (jsonCode && sample.json) {
      jsonCode.textContent = JSON.stringify(sample.json, null, 2);
    }
  }

  function applyLanguage(lang) {
    currentLang = lang;
    document.documentElement.lang = lang === "zh" ? "zh-CN" : "en";
    const dict = I18N[lang];
    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const key = el.getAttribute("data-i18n");
      if (dict[key]) {
        el.textContent = dict[key];
      }
    });

    const toggle = document.getElementById("langToggle");
    if (toggle) {
      toggle.textContent = lang === "en" ? "中文" : "EN";
    }

    // Update form placeholders for current language
    const nameInput = document.getElementById("applicantName");
    const emailInput = document.getElementById("applicantEmail");
    const orgInput = document.getElementById("applicantOrg");
    const regionInput = document.getElementById("applicantRegion");
    const purposeInput = document.getElementById("applicantPurpose");

    if (lang === "zh") {
      if (nameInput) nameInput.placeholder = "例如：张三";
      if (emailInput) emailInput.placeholder = "例如：zhangsan@university.edu.cn";
      if (orgInput) orgInput.placeholder = "例如：南方科技大学 / 某某医院眼科";
      if (regionInput) regionInput.placeholder = "例如：中国 / 新加坡 / 美国";
      if (purposeInput) purposeInput.placeholder = "请简述您的研究课题、对 FundusGround 的使用需求或特定数据划分要求...";
    } else {
      if (nameInput) nameInput.placeholder = "e.g., Jane Doe";
      if (emailInput) emailInput.placeholder = "e.g., j.doe@university.edu";
      if (orgInput) orgInput.placeholder = "e.g., Department of Ophthalmology, ...";
      if (regionInput) regionInput.placeholder = "e.g., China / United States / Singapore";
      if (purposeInput) purposeInput.placeholder = "Briefly describe your research topic, intended use of FundusGround, or any specific split requirements...";
    }

    renderSample();
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  // Tab switcher
  document.querySelectorAll(".tab-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".tab-btn").forEach((b) => {
        b.classList.remove("active");
        b.setAttribute("aria-selected", "false");
      });
      btn.classList.add("active");
      btn.setAttribute("aria-selected", "true");
      currentFormat = btn.getAttribute("data-format") || "open";
      renderSample();
    });
  });

  // Language toggle
  const langToggle = document.getElementById("langToggle");
  if (langToggle) {
    langToggle.addEventListener("click", () => {
      applyLanguage(currentLang === "en" ? "zh" : "en");
    });
  }

  // Modal controls
  const applyModal = document.getElementById("applyModal");
  const accessForm = document.getElementById("accessForm");
  const requestSuccess = document.getElementById("requestSuccess");
  const formError = document.getElementById("formError");

  function openApplyModal() {
    if (!applyModal) return;
    applyModal.hidden = false;
    document.body.style.overflow = "hidden";
    const firstInput = document.getElementById("applicantName");
    if (firstInput && !accessForm.hidden) {
      setTimeout(() => firstInput.focus(), 40);
    }
  }

  function closeApplyModal() {
    if (!applyModal) return;
    applyModal.hidden = true;
    document.body.style.overflow = "";
  }

  document.querySelectorAll(".open-apply-btn").forEach((btn) => {
    btn.addEventListener("click", openApplyModal);
  });

  document.getElementById("closeModalBtn")?.addEventListener("click", closeApplyModal);
  document.getElementById("cancelModalBtn")?.addEventListener("click", closeApplyModal);

  applyModal?.addEventListener("click", (e) => {
    if (e.target === applyModal) {
      closeApplyModal();
    }
  });

  // Form submission
  accessForm?.addEventListener("submit", async (e) => {
    e.preventDefault();
    formError.hidden = true;

    const name = document.getElementById("applicantName").value.trim();
    const email = document.getElementById("applicantEmail").value.trim();
    const institution = document.getElementById("applicantOrg").value.trim();
    const region = document.getElementById("applicantRegion").value.trim();
    const role = document.getElementById("applicantRole").value;
    const homepage = document.getElementById("applicantHomepage").value.trim();
    const purpose = document.getElementById("applicantPurpose").value.trim();
    const agreed = document.getElementById("agreeTerms").checked;
    const scopes = Array.from(accessForm.querySelectorAll('input[name="scope"]:checked')).map((el) => el.value);

    const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

    if (!name || !emailValid || !institution || !region || scopes.length === 0 || !purpose || !agreed) {
      formError.textContent = currentLang === "zh"
        ? "请完整填写姓名、有效邮箱、所属机构、国家/地区、至少一项申请数据范围、研究用途，并勾选数据使用协议。"
        : "Please complete your name, a valid email, institution, country/region, at least one requested dataset component, research purpose, and accept the usage agreement.";
      formError.hidden = false;
      return;
    }

    const now = new Date();
    const rand = Math.random().toString(36).slice(2, 6).toUpperCase();
    const requestId = `FG-${now.toISOString().slice(0, 10).replace(/-/g, "")}-${rand}`;

    latestPayload = {
      request_id: requestId,
      dataset: "FundusGround",
      portal: "https://www.med-vqa.com/FundusGround",
      submitted_at: now.toISOString(),
      applicant: { name, email, institution, region, role, homepage: homepage || null },
      requested_components: scopes,
      research_purpose: purpose,
      license_agreed: true
    };

    if (FUNDUSGROUND_SUBMIT_ENDPOINT) {
      try {
        const res = await fetch(FUNDUSGROUND_SUBMIT_ENDPOINT, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(latestPayload)
        });
        if (!res.ok) throw new Error("Request failed");
      } catch (err) {
        formError.textContent = currentLang === "zh"
          ? "在线提交接口暂时不可用，请使用下方的邮件方式发送申请。"
          : "Online submission endpoint unavailable; please submit via email below.";
      }
    }

    const summaryText = [
      `FundusGround Dataset Access Request`,
      `Request ID: ${requestId}`,
      `Date (UTC): ${now.toISOString()}`,
      `----------------------------------------`,
      `Name: ${name}`,
      `Email: ${email}`,
      `Institution: ${institution}`,
      `Country / Region: ${region}`,
      `Role: ${role}`,
      homepage ? `Homepage: ${homepage}` : null,
      `Requested Components:`,
      ...scopes.map((s) => `  - ${s}`),
      `Research Purpose:`,
      `  ${purpose}`,
      `License Agreement: Accepted (Non-commercial academic/clinical research)`
    ]
      .filter(Boolean)
      .join("\n");

    document.getElementById("receiptId").textContent = requestId;
    document.getElementById("receiptSummary").textContent = summaryText;

    const mailSubject = encodeURIComponent(`[FundusGround Access Request] ${requestId} - ${name} (${institution})`);
    const mailBody = encodeURIComponent(summaryText);
    document.getElementById("mailtoSubmitLink").href = `mailto:${CONTACT_EMAIL}?subject=${mailSubject}&body=${mailBody}`;

    accessForm.hidden = true;
    requestSuccess.hidden = false;
    const modalWin = applyModal?.querySelector(".modal-window");
    if (modalWin) modalWin.scrollTop = 0;
  });

  document.getElementById("copyReceiptBtn")?.addEventListener("click", async () => {
    const text = document.getElementById("receiptSummary")?.textContent || "";
    const btn = document.getElementById("copyReceiptBtn");
    try {
      await navigator.clipboard.writeText(text);
      const old = btn.textContent;
      btn.textContent = currentLang === "zh" ? "已复制" : "Copied!";
      setTimeout(() => {
        btn.textContent = old;
      }, 1600);
    } catch (_) {
      // Clipboard fallback ignored if blocked
    }
  });

  document.getElementById("downloadReceiptBtn")?.addEventListener("click", () => {
    if (!latestPayload) return;
    const blob = new Blob([JSON.stringify(latestPayload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${latestPayload.request_id}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  });

  document.getElementById("resetFormBtn")?.addEventListener("click", () => {
    accessForm.reset();
    formError.hidden = true;
    requestSuccess.hidden = true;
    accessForm.hidden = false;
  });

  // Image lightbox
  const lightboxModal = document.getElementById("lightboxModal");
  const lightboxImg = document.getElementById("lightboxImg");
  const lightboxCaption = document.getElementById("lightboxCaption");

  document.querySelectorAll(".zoomable-img").forEach((img) => {
    img.addEventListener("click", () => {
      lightboxImg.src = img.src;
      lightboxImg.alt = img.alt;
      const cap = img.closest("figure")?.querySelector("figcaption")?.textContent || "";
      lightboxCaption.textContent = cap;
      lightboxModal.hidden = false;
      document.body.style.overflow = "hidden";
    });
  });

  function closeLightbox() {
    if (!lightboxModal) return;
    lightboxModal.hidden = true;
    lightboxImg.src = "";
    document.body.style.overflow = "";
  }

  document.getElementById("closeLightboxBtn")?.addEventListener("click", closeLightbox);
  lightboxModal?.addEventListener("click", (e) => {
    if (e.target === lightboxModal) closeLightbox();
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      if (applyModal && !applyModal.hidden) closeApplyModal();
      if (lightboxModal && !lightboxModal.hidden) closeLightbox();
    }
  });

  // Initialize
  applyLanguage("en");
})();
