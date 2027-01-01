import Sidebar from "@/app/components/sidebar/Sidebar";
import ListSkeleton from "@/app/components/skeleton/ListSkeleton";

const Loading = () => (
  <Sidebar>
    <ListSkeleton />
  </Sidebar>
);

export default Loading;
