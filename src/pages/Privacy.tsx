import { Card } from "../components/ui";

export default function Privacy() {
  return (
    <div className="max-w-2xl mx-auto py-8">
      <Card className="bg-white p-8 md:p-10">
        <h1 className="text-2xl font-black text-island-dark mb-6">🔒 隐私协议</h1>
        <div className="prose prose-sm text-island-ink/80 leading-relaxed space-y-4 font-medium text-sm">
          <p>博客群岛重视你的隐私。本协议说明我们如何收集和使用信息。</p>

          <h2 className="text-lg font-black text-island-dark mt-6 mb-2">一、信息收集</h2>
          <p>在申请入驻时，我们会收集你主动提供的以下信息：</p>
          <ul className="list-disc pl-5 space-y-1">
            <li>岛屿名称、作者昵称</li>
            <li>博客 URL 和 RSS 地址</li>
            <li>联系邮箱（用于审核通知）</li>
            <li>岛屿简介</li>
          </ul>

          <h2 className="text-lg font-black text-island-dark mt-6 mb-2">二、信息使用</h2>
          <p>收集的信息仅用于以下用途：</p>
          <ul className="list-disc pl-5 space-y-1">
            <li>审核入驻申请并展示在群岛目录中</li>
            <li>抓取公开 RSS 内容并聚合展示</li>
            <li>发送审核结果通知邮件</li>
          </ul>

          <h2 className="text-lg font-black text-island-dark mt-6 mb-2">三、信息公开</h2>
          <p>你的岛屿名称、URL、简介和 RSS 内容摘要将在群岛公开页面展示。我们不会公开你的邮箱地址。</p>

          <h2 className="text-lg font-black text-island-dark mt-6 mb-2">四、Cookie 与追踪</h2>
          <p>本站仅使用必要的技术 Cookie 维持管理后台的登录状态。我们不使用任何第三方追踪器或分析工具。</p>

          <h2 className="text-lg font-black text-island-dark mt-6 mb-2">五、数据存储</h2>
          <p>所有数据存储在服务器内存中，服务器重启后数据可能丢失。我们不会将你的信息出售或分享给任何第三方。</p>

          <h2 className="text-lg font-black text-island-dark mt-6 mb-2">六、联系我们</h2>
          <p>如对隐私政策有任何疑问，请通过管理员的公开联系方式与我们沟通。</p>

          <p className="text-island-stroke font-bold mt-8">最后更新：2026 年 5 月</p>
        </div>
      </Card>
    </div>
  );
}
