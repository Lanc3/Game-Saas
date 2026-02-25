import type { QueryResolvers, MutationResolvers } from 'types/graphql'

import { db } from 'src/lib/db'

export const chatMessages: QueryResolvers['chatMessages'] = ({
  gameSessionId,
}) => {
  return db.chatMessage.findMany({
    where: { gameSessionId },
    orderBy: { createdAt: 'asc' },
  })
}

export const sendChatMessage: MutationResolvers['sendChatMessage'] = ({
  input,
}) => {
  return db.chatMessage.create({
    data: {
      gameSessionId: input.gameSessionId,
      senderType: input.senderType,
      senderId: input.senderId,
      senderName: input.senderName,
      message: input.message,
      isPrivate: input.isPrivate ?? false,
      recipientId: input.recipientId,
    },
  })
}

export const ChatMessage = {
  session: (_obj: unknown, { root }: { root: { id: number } }) => {
    return db.chatMessage.findUnique({ where: { id: root?.id } }).session()
  },
}
