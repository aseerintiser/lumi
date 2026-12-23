import { Logo } from "@/components/logo";

export default function Home() {
  return (
    <>
      <header className="opening">
        <div className="bar">
          <Logo />
          <span>AI guide, not official</span>
        </div>
        <div className="scene" />
      </header>
      <main>
        <h1>Hi, I am Lumi.</h1>
        <p>
          I will help international students in Tampere with housing. I look for the answer on official pages and show
          you where it says so.
        </p>
        <p className="quiet">You cannot ask me anything yet. My chat is being built now.</p>
      </main>
      <footer>Research prototype. Not an official service.</footer>
    </>
  );
}
