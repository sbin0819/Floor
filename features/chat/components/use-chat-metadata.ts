"use client";

import { useSyncExternalStore } from "react";
import { skipToken, useQuery, useQueryClient } from "@tanstack/react-query";
import type { UserStatus } from "@/features/people/status";
import { CHAT_NAV_KEY, pendingMyStatus } from "../nav-state";
import type { ChatNav } from "../types";

export type ChatMetadata = {
  chatToasts: boolean;
  tabBadge: boolean;
  myStatus: UserStatus;
  blockedUserIds: readonly string[];
};

const subscribeNothing = () => () => {};
const afterHydration = () => true;
const duringHydration = () => false;

// 요청은 앱 틀의 ChatNavSync 하나가 맡는다. 초기 미확인은 빈 차단 목록과 다르다.
// 캐시는 앱 틀의 다른 Suspense 경계가 그리면서 채우므로, 서버에서는 스트리밍 순서에,
// 브라우저에서는 수화 순서에 따라 같은 첫 렌더에서도 있거나 없다. 서버와 수화 중에는
// 언제나 미확인으로 보고, 수화가 끝난 뒤 다시 그릴 때 캐시 값을 쓴다.
export function useChatMetadata() {
  const client = useQueryClient();
  const hydrated = useSyncExternalStore(
    subscribeNothing,
    afterHydration,
    duringHydration,
  );
  const { data: cached } = useQuery<ChatNav & Partial<ChatMetadata>>({
    queryKey: CHAT_NAV_KEY,
    queryFn: skipToken,
    enabled: false,
  });
  const data = hydrated ? cached : undefined;
  return {
    chatToasts: data?.chatToasts,
    tabBadge: data?.tabBadge,
    filesEnabled: data?.filesEnabled ?? false,
    myStatus:
      data?.myStatus ?? (hydrated ? pendingMyStatus(client) : undefined),
    blockedUserIds: data?.blockedUserIds,
  };
}
