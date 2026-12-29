const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

export default function NotFound() {
  return <main style={{ padding: "10vh 7vw" }}><p>404 — PAGE NOT FOUND</p><h1>This story has moved.</h1><a href={basePath || "/"}>Return to the newsroom →</a></main>;
}
