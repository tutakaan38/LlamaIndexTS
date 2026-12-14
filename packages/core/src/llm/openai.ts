import OpenAI, {
  CreateEmbeddingResponse,
  CreateEditResponse
} from "openai";
import { AxiosRequestConfig, AxiosResponse } from "axios";
import fetchAdapter from "./fetchAdapter";

/**
 * OpenAIWrapper is a wrapper around the OpenAI API that uses fetch instead of axios
 */
export class OpenAIWrapper extends OpenAI {
  createCompletion(
    createCompletionRequest: OpenAI.CompletionCreateParams,
    options?: AxiosRequestConfig
  ): Promise<AxiosResponse<OpenAI.Completion, any>> {
    return super.completions.create(createCompletionRequest, {
          adapter: fetchAdapter,
          ...options,
        }).then((r) => ({ data: r }));
  }

  createChatCompletion(
    createChatCompletionRequest: OpenAI.Chat.ChatCompletionCreateParamsNonStreaming,
    options?: AxiosRequestConfig<any> | undefined
  ): Promise<AxiosResponse<OpenAI.Chat.ChatCompletion, any>> {
    return super.chat.completions.create(createChatCompletionRequest, {
          adapter: fetchAdapter,
          ...options,
        }).then((r) => ({ data: r }));
  }

  createEmbedding(
    createEmbeddingRequest: OpenAI.EmbeddingCreateParams,
    options?: AxiosRequestConfig<any> | undefined
  ): Promise<AxiosResponse<OpenAI.CreateEmbeddingResponse, any>> {
    return super.embeddings.create(createEmbeddingRequest, {
          adapter: fetchAdapter,
          ...options,
        }).then((r) => ({ data: r }));
  }

  createModeration(
    createModerationRequest: OpenAI.ModerationCreateParams,
    options?: AxiosRequestConfig<any> | undefined
  ): Promise<AxiosResponse<OpenAI.ModerationCreateResponse, any>> {
    return super.createModeration(createModerationRequest, {
      adapter: fetchAdapter,
      ...options,
    });
  }

  createEdit(
    createEditRequest: { model: string; input?: string; instruction: string; n?: number | null; temperature?: number | null; top_p?: number | null },
    options?: AxiosRequestConfig<any> | undefined
  ): Promise<AxiosResponse<any, any>> {
    return super.createEdit(createEditRequest, {
      adapter: fetchAdapter,
      ...options,
    });
  }
}

export class OpenAISession {
  openAIKey: string | null = null;
  openai: OpenAIWrapper;

  constructor(openAIKey: string | null = null) {
    if (openAIKey) {
      this.openAIKey = openAIKey;
    } else if (process.env.OPENAI_API_KEY) {
      this.openAIKey = process.env.OPENAI_API_KEY;
    } else {
      throw new Error("Set OpenAI Key in OPENAI_API_KEY env variable");
    }

    const configuration = {
          apiKey: this.openAIKey,
        };

    this.openai = new OpenAIWrapper(configuration);
  }
}

let defaultOpenAISession: OpenAISession | null = null;

export function getOpenAISession(openAIKey: string | null = null) {
  if (!defaultOpenAISession) {
    defaultOpenAISession = new OpenAISession(openAIKey);
  }

  return defaultOpenAISession;
}

export * from "openai";
