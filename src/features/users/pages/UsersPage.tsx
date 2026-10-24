import { useState } from "react";
import { useMyProfile } from "@/features/dashboard/hooks/useMyProfile";
import { CreateUserPanel } from "@/features/users/components/CreateUserPanel";
import { useUsers } from "../hooks/useUsers";
import { useUserProfile } from "../hooks/useUserProfile";
import { useUserRatingChart } from "../hooks/useUserRatingChart";
import { UserSearchInput } from "../components/UserSearchInput";
import { UserProfileCard } from "../components/UserProfileCard";

export function UsersPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedUserId, setSelectedUserId] = useState<number | null>(null);

  const profileQuery = useMyProfile();

  const usersQuery = useUsers({
    q: searchQuery || undefined,
    page: 0,
    size: 20,
  });

  const profileQueryForSelectedUser = useUserProfile(selectedUserId);

  const singleRatingQuery = useUserRatingChart(selectedUserId, "SINGLE");

  const doubleRatingQuery = useUserRatingChart(selectedUserId, "DOUBLE");

  const users = usersQuery.data?.data?.content ?? [];
  const isAdmin = profileQuery.data?.data?.role === "ADMIN";

  const handleSelectUser = (userId: number, username: string) => {
    setSelectedUserId(userId);
    setSearchQuery(username);
  };

  return (
    <>
      {isAdmin && <CreateUserPanel />}

      <div className="mb-4">
        <UserSearchInput
          users={users}
          selectedUserId={selectedUserId}
          searchQuery={searchQuery}
          onSelectUser={handleSelectUser}
          onChangeSearchQuery={setSearchQuery}
          onClearSelection={() => setSelectedUserId(null)}
          isSearching={usersQuery.isFetching}
        />
      </div>

      {usersQuery.isLoading ? (
        <p className="text-sm text-white/60">Loading users…</p>
      ) : usersQuery.isError ? (
        <div className="rounded-[1.5rem] border border-red-500/20 bg-red-500/10 p-5 text-sm text-red-300">
          Unable to load users.
        </div>
      ) : selectedUserId ==
        null ? null : profileQueryForSelectedUser.isLoading ||
        singleRatingQuery.isLoading ||
        doubleRatingQuery.isLoading ? (
        <p className="text-sm text-white/60">Loading profile…</p>
      ) : profileQueryForSelectedUser.isError ||
        !profileQueryForSelectedUser.data ||
        singleRatingQuery.isError ||
        doubleRatingQuery.isError ? (
        <div className="rounded-[1.5rem] border border-red-500/20 bg-red-500/10 p-5 text-sm text-red-300">
          Unable to load user profile.
        </div>
      ) : (
        <UserProfileCard
          user={profileQueryForSelectedUser.data}
          singleChart={singleRatingQuery.data}
          doubleChart={doubleRatingQuery.data}
        />
      )}
    </>
  );
}
