import getConversations from "../actions/getConversations";
import Welcome from "../components/welcome/Welcome";

const Users = async () => (
  <div className="hidden lg:block lg:pl-list h-full">
    <Welcome conversations={await getConversations()} />
  </div>
);

export default Users;
