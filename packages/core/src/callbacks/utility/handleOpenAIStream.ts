import { globalsHelper } from "../../GlobalsHelper";
import { StreamCallbackResponse, Event } from "../CallbackManager";
import { StreamToken } from "../CallbackManager";

export async function handleOpenAIStream({
  response,
  onLLMStream,
  parentEvent,
}: {
  response: any;
  onLLMStream: (data: StreamCallbackResponse) => void;
  parentEvent?: Event;
}): Promise<string> {
  const event = globalsHelper.createEvent({
    parentEvent,
    type: "llmPredict",
  });
  let index = 0;
  let cumulativeText = "";
  // openai v4 returns an async iterable of already parsed chunks
  for await (const chunk of response as AsyncIterable<StreamToken>) {
    const token: StreamToken = chunk;
    const { content = "", role = "assistant" } = token?.choices[0]?.delta ?? {};
    // ignore the first token
    if (!content && role === "assistant" && index === 0) {
      continue;
    }
    cumulativeText += content;
    onLLMStream?.({ event, index, token });
    index++;
  }
  onLLMStream?.({ event, index, isDone: true });
  return cumulativeText;
}

