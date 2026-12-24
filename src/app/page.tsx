import { Chat } from "@/components/chat/chat";
import { pageState } from "@/lib/page-state";

export default async function Home() {
  return (
    <Chat
      page={await pageState()}
      scene={
        <>
          <div className="scene" />
          <div className="hello">
            <h1>Hi, I am Lumi.</h1>
            <p>
              Ask me about student homes, banks and healthcare in Finland. I am an AI. I look on official pages and show you
              where it says so.
            </p>
          </div>
        </>
      }
    />
  );
}
