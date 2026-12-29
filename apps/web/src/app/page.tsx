const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
const stories = [
  { category: "PLATFORM", date: "December 2026", title: "A clearer way to publish the stories that matter.", summary: "Open Newsroom brings official announcements, press releases, and editorial updates into one open platform.", tone: "ink" },
  { category: "OPEN SOURCE", date: "Coming next", title: "Built to belong to the people who publish.", summary: "Own your content, host your newsroom, and distribute stories through open standards.", tone: "sand" },
  { category: "MULTILINGUAL", date: "Roadmap", title: "One newsroom. Every language.", summary: "Designed for Arabic and English from the foundations, with right-to-left and left-to-right experiences.", tone: "blue" },
];

export default function HomePage() {
  return (
    <main>
      <header className="topbar">
        <a className="brand" href={basePath || "/"} aria-label="Open Newsroom home"><span className="brand-mark">N</span> Open Newsroom</a>
        <nav aria-label="Main navigation"><a href="#stories">Stories</a><a href="#about">About</a><a className="nav-cta" href="https://github.com/dawoodalbarakani/open-newsroom">GitHub <span aria-hidden="true">↗</span></a></nav>
      </header>
      <section className="hero" id="about">
        <p className="eyebrow">THE OPEN EDITORIAL PLATFORM</p>
        <h1>Stories deserve<br/><em>a home of their own.</em></h1>
        <p className="hero-copy">A thoughtful, open-source newsroom for official news, announcements, and the ideas shaping what comes next.</p>
        <a className="text-link" href="#stories">Explore the newsroom <span aria-hidden="true">↓</span></a>
        <div className="hero-art" aria-hidden="true"><div className="art-orbit orbit-one"/><div className="art-orbit orbit-two"/><div className="art-core">N</div><span className="art-label label-one">OPEN BY DESIGN</span><span className="art-label label-two">PUBLISH WITH PURPOSE</span></div>
      </section>
      <section className="stories" id="stories">
        <div className="section-heading"><div><p className="eyebrow">THE LATEST</p><h2>From the newsroom.</h2></div><span className="story-count">01 — 03</span></div>
        <div className="story-grid">{stories.map((story, index) => <article className="story-card" key={story.title}><div className={`story-art ${story.tone}`}><span className="art-index">0{index + 1}</span><span className="art-symbol">{index === 0 ? "✳" : index === 1 ? "↗" : "文"}</span></div><div className="story-meta"><span>{story.category}</span><time>{story.date}</time></div><h3>{story.title}</h3><p>{story.summary}</p><a href="https://github.com/dawoodalbarakani/open-newsroom" aria-label={`Read more about ${story.title}`}>Read story <span aria-hidden="true">↗</span></a></article>)}</div>
      </section>
      <footer><a className="brand" href={basePath || "/"}><span className="brand-mark">N</span> Open Newsroom</a><span>Open standards. Independent publishing.</span><span>© 2026 Open Newsroom</span></footer>
    </main>
  );
}
