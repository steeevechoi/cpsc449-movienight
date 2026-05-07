// src/utils/nominationsApi.ts
import axios from "axios";

export interface Nomination {
  id: number;
  group_id: number;
  user_id: string;
  category: "movie" | "food";
  title: string;
  description: string | null;
  created_at: string;
  vote_count: number;
  user_voted: boolean;
}

export const getNominations = (groupId: number, userId: string, category?: string) =>
  axios
    .get<Nomination[]>(`/api/groups/${groupId}/nominations`, {
      params: { user_id: userId, ...(category ? { category } : {}) },
    })
    .then((r) => r.data);

export const createNomination = (
  groupId: number,
  userId: string,
  category: "movie" | "food",
  title: string,
  description?: string
) =>
  axios
    .post<Nomination>(`/api/groups/${groupId}/nominations`, {
      user_id: userId,
      category,
      title,
      description,
    })
    .then((r) => r.data);

export const deleteNomination = (nominationId: number, userId: string) =>
  axios.delete(`/api/nominations/${nominationId}`, { params: { user_id: userId } });

export const toggleVote = (nominationId: number, userId: string) =>
  axios
    .post<{ voted: boolean; vote_count: number }>(`/api/nominations/${nominationId}/vote`, {
      user_id: userId,
    })
    .then((r) => r.data);
