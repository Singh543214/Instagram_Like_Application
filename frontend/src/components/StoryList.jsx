"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Plus } from "lucide-react";
import api from "@/services/api";
import { useAuth } from "@/context/AuthContext";
import Avatar from "./Avatar";
import StoryModal from "./StoryModal";

function groupStoriesByUser(rawItems = [], currentUser = null) {
  const map = new Map();

  rawItems.forEach((item) => {
    if (!item) return;

    // Support pre-grouped format: { user, stories: [...] }
    if (Array.isArray(item.stories) && item.user?._id) {
      const id = String(item.user._id);
      const existing = map.get(id) || { user: item.user, stories: [] };
      existing.stories.push(...item.stories);
      map.set(id, existing);
      return;
    }

    // Standard flat Story document format: { _id, userId: { _id, username, ... }, image, createdAt }
    const author =
      item.userId && typeof item.userId === "object"
        ? item.userId
        : item.user && typeof item.user === "object"
          ? item.user
          : currentUser;

    if (!author?._id || !item.image) return;
    const id = String(author._id);
    if (!map.has(id)) {
      map.set(id, { user: author, stories: [] });
    }
    map.get(id).stories.push(item);
  });

  return Array.from(map.values()).map((group) => ({
    ...group,
    stories: [...group.stories].sort(
      (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
    )
  }));
}

export default function StoryList() {
  const { user: currentUser } = useAuth();

  const [rawStories, setRawStories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalMode, setModalMode] = useState(null); // "view" | "create" | null
  const [activeGroup, setActiveGroup] = useState(null);

  const fetchStories = useCallback(async (silent = false) => {
    if (!silent) {
      setLoading(true);
    }
    try {
      const response = await api.get("/stories/feed");
      const data = response?.data?.data || {};
      const items = data.stories || data.groups || [];
      setRawStories(items);
    } catch {
      // Non-fatal so Home feed stays usable even if stories endpoint is unavailable
      if (!silent) {
        setRawStories([]);
      }
    } finally {
      if (!silent) {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    fetchStories(false);
  }, [fetchStories]);

  // Keep active stories fresh without needing a manual browser refresh
  useEffect(() => {
    const syncStories = () => {
      if (document.visibilityState === "visible") {
        fetchStories(true);
      }
    };

    const intervalId = window.setInterval(syncStories, 20000);
    window.addEventListener("focus", syncStories);
    document.addEventListener("visibilitychange", syncStories);

    return () => {
      window.clearInterval(intervalId);
      window.removeEventListener("focus", syncStories);
      document.removeEventListener("visibilitychange", syncStories);
    };
  }, [fetchStories]);

  const groups = useMemo(
    () => groupStoriesByUser(rawStories, currentUser),
    [rawStories, currentUser]
  );

  const ownGroup = useMemo(
    () =>
      currentUser?._id
        ? groups.find((g) => String(g.user._id) === String(currentUser._id)) || null
        : null,
    [groups, currentUser?._id]
  );

  const otherGroups = useMemo(
    () =>
      currentUser?._id
        ? groups.filter((g) => String(g.user._id) !== String(currentUser._id))
        : groups,
    [groups, currentUser?._id]
  );

  const handleStoryCreated = (newStory) => {
    const normalized =
      newStory.userId && typeof newStory.userId === "object"
        ? newStory
        : { ...newStory, userId: currentUser };
    setRawStories((prev) => [normalized, ...prev]);
  };

  const handleStoryDeleted = (deletedId) => {
    setRawStories((prev) =>
      prev
        .map((item) => {
          if (Array.isArray(item.stories)) {
            return {
              ...item,
              stories: item.stories.filter((s) => s._id !== deletedId)
            };
          }
          return item;
        })
        .filter((item) => {
          if (Array.isArray(item.stories)) return item.stories.length > 0;
          return item._id !== deletedId;
        })
    );
    setActiveGroup((prev) => {
      if (!prev) return null;
      const remaining = prev.stories.filter((s) => s._id !== deletedId);
      return remaining.length > 0 ? { ...prev, stories: remaining } : null;
    });
  };

  return (
    <section
      aria-label="Stories"
      className="mb-4 border-b border-[#E7E7E7] bg-white px-4 py-3.5 sm:mb-6 sm:rounded-xl sm:border sm:border-[#E8E8E8] sm:px-5 sm:py-4"
    >
      <h2 className="mb-3 text-[14px] font-bold text-[#262626] sm:text-[16px]">Stories</h2>

      <div className="flex items-start gap-5 overflow-x-auto pb-1">
        {/* Current User Story Tile */}
        {currentUser && (
          <div className="flex shrink-0 flex-col items-center gap-1.5">
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  if (ownGroup) {
                    setActiveGroup(ownGroup);
                    setModalMode("view");
                  } else {
                    setModalMode("create");
                  }
                }}
                aria-label={ownGroup ? "View your story" : "Add a story"}
                className="block rounded-full transition hover:opacity-90"
              >
                <Avatar
                  src={currentUser.profileImage}
                  name={currentUser.fullName}
                  username={currentUser.username}
                  size="lg"
                  ring={Boolean(ownGroup)}
                />
              </button>

              <button
                type="button"
                onClick={() => setModalMode("create")}
                aria-label="Add new story"
                className="absolute -right-0.5 -bottom-0.5 flex h-5 w-5 items-center justify-center rounded-full border-2 border-white bg-[#0095F6] text-white transition hover:bg-[#1877F2]"
              >
                <Plus className="h-3 w-3" strokeWidth={3} />
              </button>
            </div>

            <span className="max-w-[68px] truncate text-[11px] font-medium text-[#555555]">
              Your story
            </span>
          </div>
        )}

        {/* Loading Placeholders */}
        {loading &&
          Array.from({ length: 4 }).map((_, index) => (
            <div key={index} className="flex shrink-0 flex-col items-center gap-1.5">
              <div className="h-[56px] w-[56px] animate-pulse rounded-full bg-[#EFEFEF]" />
              <div className="h-2.5 w-12 animate-pulse rounded bg-[#F3F4F6]" />
            </div>
          ))}

        {/* Followed Users' Active Stories */}
        {!loading &&
          otherGroups.map((group) => (
            <button
              key={group.user._id}
              type="button"
              onClick={() => {
                setActiveGroup(group);
                setModalMode("view");
              }}
              className="flex shrink-0 flex-col items-center gap-1.5 transition hover:opacity-90"
            >
              <Avatar
                src={group.user.profileImage}
                name={group.user.fullName}
                username={group.user.username}
                size="lg"
                ring
              />
              <span className="max-w-[68px] truncate text-[11px] font-medium text-[#555555]">
                {group.user.fullName?.split(" ")[0] || group.user.username}
              </span>
            </button>
          ))}
      </div>

      <StoryModal
        isOpen={Boolean(modalMode)}
        mode={modalMode || "view"}
        group={activeGroup}
        onClose={() => {
          setModalMode(null);
          setActiveGroup(null);
        }}
        onStoryCreated={handleStoryCreated}
        onStoryDeleted={handleStoryDeleted}
      />
    </section>
  );
}
