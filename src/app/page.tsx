import { Chat } from "@/components/chat/chat";
import { Scene } from "@/components/scene";
import { pageState } from "@/lib/page-state";

export default async function Home() {
  return (
    <Chat
      page={await pageState()}
      scene={
        <>
          <Scene />
          <div className="hello">
            <h1>Hi, I am Lumi.</h1>
            <p>
              I am an AI guide for new students in Finland. I look for the answer on official pages and show you where it
              says so.
            </p>
          </div>
        </>
      }
    />
  );
}
