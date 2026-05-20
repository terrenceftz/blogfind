import { Card } from "../components/ui";

export default function Agreement() {
  return (
    <div className="max-w-2xl mx-auto py-8">
      <Card className="bg-white p-8 md:p-10">
        <h1 className="text-2xl font-black text-island-dark mb-6">📜 博客入驻协议</h1>
        <div className="prose prose-sm text-island-ink/80 leading-relaxed space-y-4 font-medium text-sm">
          <p>欢迎申请加入博客群岛。提交申请即表示你同意以下条款：</p>

          <h2 className="text-lg font-black text-island-dark mt-6 mb-2">一、内容原创</h2>
          <p>入驻博客须为独立原创内容站点。我们不接受以下类型：</p>
          <ul className="list-disc pl-5 space-y-1">
            <li>内容采集站、镜像站或批量转载站</li>
            <li>大量 AI 生成的低质量水文</li>
            <li>违反中华人民共和国法律法规的内容</li>
            <li>赌博、色情、诈骗等非法内容</li>
          </ul>

          <h2 className="text-lg font-black text-island-dark mt-6 mb-2">二、RSS 要求</h2>
          <p>你的博客须提供有效的 RSS 或 Atom 订阅源，确保文章能够被群岛系统正常抓取。如果 RSS 地址变更，请及时更新。</p>

          <h2 className="text-lg font-black text-island-dark mt-6 mb-2">三、链接保留</h2>
          <p>群岛展示你的文章标题、摘要及原文链接。用户点击后将跳转至你的原始页面，所有流量归属原作者。</p>

          <h2 className="text-lg font-black text-island-dark mt-6 mb-2">四、审核与下架</h2>
          <p>所有申请须经管理员审核。我们保留在不事先通知的情况下拒绝或下架任何岛屿的权利，包括但不限于：长期无法访问、内容质量严重下降、违反上述条款等情况。</p>

          <h2 className="text-lg font-black text-island-dark mt-6 mb-2">五、协议变更</h2>
          <p>本协议可能随时更新，更新后将在此页面公布。继续使用即视为同意新的条款。</p>

          <p className="text-island-stroke font-bold mt-8">最后更新：2026 年 5 月</p>
        </div>
      </Card>
    </div>
  );
}
