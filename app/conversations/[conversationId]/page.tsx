import getConversationById from "@/app/actions/getConversationById";
import getMessages from "@/app/actions/getMessages";
import EmptyState from "@/app/components/EmptyState";
import LazyMediaRoom from "@/app/components/LazyMediaRoom";

import Body from "./components/Body";
import Form from "./components/Form";
import Header from "./components/Header";

interface PageProps {
  params: Promise<{ conversationId: string }>;
  searchParams: Promise<{ video?: string }>;
}

const ConversationPage = async ({ params, searchParams }: PageProps) => {
  const conversation = await getConversationById((await params).conversationId);

  if (!conversation) {
    return (
      <div className="lg:pl-list h-full">
        <EmptyState
          title="This chat isn't available"
          text="It may have been deleted. Choose another from the chats."
        />
      </div>
    );
  }

  const { video } = await searchParams;

  return (
    <div className="lg:pl-list h-full">
      <div className="h-full flex flex-col bg-chat">
        <Header conversation={conversation} />
        {video ? (
          <LazyMediaRoom key={conversation.id} chatId={conversation.id} />
        ) : (
          <>
            <Body
              key={conversation.id}
              conversationId={conversation.id}
              isGroup={!!conversation.isGroup}
              initialPage={await getMessages(conversation.id)}
            />
            <Form
              key={`form-${conversation.id}`}
              conversationId={conversation.id}
            />
          </>
        )}
      </div>
    </div>
  );
};

export default ConversationPage;
