library(shiny)
library(DT)
library(dplyr)

# ──────────────────────────────────────────────
# 数据读取（支持 CSV / Excel）
# ──────────────────────────────────────────────
load_data <- function(path = "data/breed_data.csv") {
  if (!file.exists(path)) {
    # 返回空 dataframe，结构要匹配
    return(data.frame(
      材料名称 = character(),
      通道     = character(),
      年份     = numeric(),
      阶段     = character(),
      来源     = character(),
      备注     = character(),
      stringsAsFactors = FALSE
    ))
  }
  read.csv(path, stringsAsFactors = FALSE, fileEncoding = "UTF-8")
}

# ──────────────────────────────────────────────
# UI
# ──────────────────────────────────────────────
ui <- fluidPage(
  tags$head(
    tags$style(HTML("
      body { font-family: 'Microsoft YaHei', sans-serif; }
      .well { background: #f9f9f9; }
      h2 { color: #2e7d32; }
      .通道-tag {
        padding: 2px 8px;
        border-radius: 4px;
        font-size: 13px;
      }
      .通道-多点鉴定 { background: #e3f2fd; color: #1565c0; }
      .通道-省区     { background: #fff3e0; color: #e65100; }
      .通道-国区     { background: #f3e5f5; color: #6a1b9a; }
      .通道-预试     { background: #e8f5e9; color: #2e7d32; }
      .my-title { font-size: 22px; font-weight: bold; color: #2e7d32; }
    "))
  ),

  titleDiv(class = "my-title", "🌱 SoyShow — 大豆育种材料追踪"),

  fluidRow(
    column(3,
      wellPanel(
        h4("🔍 筛选条件"),
        selectInput("通道", "通道",
          choices = c("全部", "多点鉴定", "省区", "国区", "预试"),
          selected = "全部", multiple = FALSE),

        selectInput("年份", "年份",
          choices = c("全部", 2020:2030),
          selected = "全部", multiple = FALSE),

        selectInput("阶段", "阶段",
          choices = c("全部", "第一年", "第二年", "第三年", "晋级", "淘汰"),
          selected = "全部", multiple = FALSE),

        textInput("搜索", "🔎 搜索材料名称",
          placeholder = "输入名称关键字..."),

        hr(),
        p(em("📁 数据文件: data/breed_data.csv")),
        a(href = "#", "📥 下载示例数据", onclick = "alert('见 data/sample_data.csv')")
      )
    ),

    column(9,
      wellPanel(
        h4("📋 材料列表"),
        DT::dataTableOutput("table")
      )
    )
  ),

  fluidRow(
    column(12,
      wellPanel(
        h4("📊 统计概览"),
        fluidRow(
          column(3, wellPanel(h5("总数"), textOutput("n_total"))),
          column(3, wellPanel(h5("多点鉴定"), textOutput("n_multi"))),
          column(3, wellPanel(h5("省区"), textOutput("n_prov"))),
          column(3, wellPanel(h5("国区"), textOutput("n_natl")))
        )
      )
    )
  )
)

# ──────────────────────────────────────────────
# SERVER
# ──────────────────────────────────────────────
server <- function(input, output, session) {

  data <- reactive({
    d <- load_data()
    if (nrow(d) == 0) return(d)

    # 过滤
    if (!is.null(input$通道) && input$通道 != "全部") {
      d <- d[d$通道 == input$通道, ]
    }
    if (!is.null(input$年份) && input$年份 != "全部") {
      d <- d[d$年份 == as.numeric(input$年份), ]
    }
    if (!is.null(input$阶段) && input$阶段 != "全部") {
      d <- d[d$阶段 == input$阶段, ]
    }
    if (!is.null(input$搜索) && input$搜索 != "") {
      d <- d[grepl(input$搜索, d$材料名称, fixed = TRUE), ]
    }
    d
  })

  output$table <- DT::renderDataTable({
    d <- data()
    if (nrow(d) == 0) {
      return(DT::datatable(data.frame(
        提示 = "暂无数据，请检查 data/breed_data.csv 或上传数据"
      )))
    }

    # 通道着色 HTML
    d$通道 <- sapply(d$通道, function(ch) {
      cls <- switch(ch,
        "多点鉴定" = "通道-tag 通道-多点鉴定",
        "省区"     = "通道-tag 通道-省区",
        "国区"     = "通道-tag 通道-国区",
        "预试"     = "通道-tag 通道-预试",
        "通道-tag"
      )
      sprintf('<span class="%s">%s</span>', cls, ch)
    })

    DT::datatable(d, escape = FALSE, rownames = FALSE,
      options = list(
        pageLength = 50,
        language = list(
          zeroRecords = "没有找到匹配记录",
          search = "搜索:",
          lengthMenu = "每页 _MENU_ 条",
          info = "显示 _START_ 到 _END_，共 _TOTAL_ 条"
        )
      ))
  })

  # 统计
  all <- load_data()
  output$n_total <- renderText(nrow(all))
  output$n_multi <- renderText(nrow(all[all$通道 == "多点鉴定", ]))
  output$n_prov  <- renderText(nrow(all[all$通道 == "省区", ]))
  output$n_natl  <- renderText(nrow(all[all$通道 == "国区", ]))
}

# ──────────────────────────────────────────────
# RUN
# ──────────────────────────────────────────────
shinyApp(ui = ui, server = server)
