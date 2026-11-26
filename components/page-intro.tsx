export default function PageIntro({ title, description, meta, children }: { title: string; description?: string; meta?: string; children?: React.ReactNode }) {
  return <div className="shell page-intro">
    {meta && <p className="page-meta">{meta}</p>}
    <h1>{title}</h1>
    {description && <p>{description}</p>}
    {children && <div className="page-actions">{children}</div>}
  </div>;
}
