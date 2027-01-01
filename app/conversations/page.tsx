import getConversations from "../actions/getConversations";
import getUsers from "../actions/getUsers";
import Welcome from "../components/welcome/Welcome";

const Conversations = async () => (
  <div className="hidden lg:block lg:pl-list h-full">
    <Welcome conversations={await getConversations()} users={await getUsers()} />
  </div>
);

export default Conversations;
