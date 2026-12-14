// Fixed IDs couple the eight source examples to the ring; editorial text comes from #ls-teams.
const teams = [
  {
    "id": "product",
    "name": "产品策划部",
    "code": "PRODUCT STRATEGY",
    "tech": [
      "用户研究",
      "产品策划",
      "内容运营",
      "数据分析"
    ],
    "subteams": []
  },
  {
    "id": "ui",
    "name": "UI 设计部",
    "code": "UI DESIGN",
    "tech": [
      "Figma",
      "交互设计",
      "设计系统",
      "视觉动效"
    ],
    "subteams": []
  },
  {
    "id": "research",
    "name": "研发部",
    "code": "ENGINEERING",
    "tech": [
      "前端工程",
      "Java",
      "Golang",
      "Python"
    ],
    "subteams": [
      {
        "id": "frontend",
        "name": "前端组",
        "code": "FRONTEND",
        "tech": [
          "HTML/CSS",
          "JavaScript",
          "Vue",
          "工程化"
        ]
      },
      {
        "id": "backend-java",
        "name": "后端 Java 组",
        "code": "BACKEND / JAVA",
        "tech": [
          "Java",
          "Spring",
          "MySQL",
          "服务设计"
        ]
      },
      {
        "id": "backend-golang",
        "name": "后端 Go 组",
        "code": "BACKEND / GOLANG",
        "tech": [
          "Golang",
          "Gin",
          "Docker",
          "云原生"
        ]
      },
      {
        "id": "backend-python",
        "name": "后端 Python 组",
        "code": "BACKEND / PYTHON",
        "tech": [
          "Python",
          "FastAPI",
          "AI",
          "数据处理"
        ]
      }
    ]
  },
  {
    "id": "ops-security",
    "name": "运维及安全部",
    "code": "OPS & SECURITY",
    "tech": [
      "Linux",
      "Docker",
      "Nginx",
      "安全审计"
    ],
    "subteams": [
      {
        "id": "operations",
        "name": "运维组",
        "code": "OPERATIONS",
        "tech": [
          "Linux",
          "Docker",
          "Nginx",
          "监控告警"
        ]
      },
      {
        "id": "security",
        "name": "安全组",
        "code": "SECURITY",
        "tech": [
          "安全审计",
          "渗透测试",
          "漏洞分析",
          "应急响应"
        ]
      }
    ]
  }
];
