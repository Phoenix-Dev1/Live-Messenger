"use client";

import { useState } from "react";

import ListPanel from "@/app/components/sidebar/ListPanel";
import { PublicUser } from "@/app/types";

import UserBox from "./UserBox";

const UserList = ({ items }: { items: PublicUser[] }) => {
  const [query, setQuery] = useState("");

  const search = query.trim().toLowerCase();
  const users = items
    .filter((user) => (user.name ?? "").toLowerCase().includes(search))
    .sort((a, b) => (a.name ?? "").localeCompare(b.name ?? ""));

  return (
    <ListPanel
      title="People"
      search={{ value: query, onChange: setQuery, label: "Search people" }}
    >
      {users.map((user) => (
        <UserBox key={user.id} data={user} />
      ))}
      {!users.length && (
        <p className="px-4 py-3 text-dim">
          {search ? "Nobody by that name." : "Nobody else has joined yet."}
        </p>
      )}
    </ListPanel>
  );
};

export default UserList;
