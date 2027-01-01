import EmptyState from "../components/EmptyState";

const Users = () => (
  <div className="hidden lg:block lg:pl-list h-full">
    <EmptyState
      title="Say hello to someone"
      text="Choose a person from the list to open a chat."
    />
  </div>
);

export default Users;
