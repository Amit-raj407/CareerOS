import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import { API_BASE_URL } from '@/lib/config';
import type { JobApplication } from '@/types';

type CreateApplicationPayload = Omit<JobApplication, 'id' | 'tasks' | 'contacts' | 'interviews'>;

export const api = createApi({
  reducerPath: 'api',
  baseQuery: fetchBaseQuery({ baseUrl: API_BASE_URL }),
  tagTypes: ['Application'],
  endpoints: (builder) => ({
    // --- Applications ---
    getApplications: builder.query<JobApplication[], void>({
      query: () => '/api/applications',
      providesTags: (result) =>
        result
          ? [
              ...result.map(({ id }) => ({ type: 'Application' as const, id })),
              { type: 'Application', id: 'LIST' },
            ]
          : [{ type: 'Application', id: 'LIST' }],
    }),

    createApplication: builder.mutation<JobApplication, CreateApplicationPayload>({
      query: (body) => ({ url: '/api/applications', method: 'POST', body }),
      invalidatesTags: [{ type: 'Application', id: 'LIST' }],
    }),

    updateApplication: builder.mutation<JobApplication, { id: string; body: Partial<JobApplication> }>({
      query: ({ id, body }) => ({ url: `/api/applications/${id}`, method: 'PATCH', body }),
      invalidatesTags: (_r, _e, { id }) => [{ type: 'Application', id }],
    }),

    deleteApplication: builder.mutation<void, string>({
      query: (id) => ({ url: `/api/applications/${id}`, method: 'DELETE' }),
      invalidatesTags: [{ type: 'Application', id: 'LIST' }],
    }),

    moveApplicationPhase: builder.mutation<JobApplication, { id: string; destinationPhase: string }>({
      query: ({ id, destinationPhase }) => ({
        url: `/api/applications/${id}/phase`,
        method: 'PATCH',
        body: { destinationPhase },
      }),
      invalidatesTags: (_r, _e, { id }) => [{ type: 'Application', id }],
    }),

    // --- Tasks ---
    addTask: builder.mutation<JobApplication, { id: string; title: string; dueDate?: string }>({
      query: ({ id, ...body }) => ({ url: `/api/applications/${id}/tasks`, method: 'POST', body }),
      invalidatesTags: (_r, _e, { id }) => [{ type: 'Application', id }],
    }),

    updateTask: builder.mutation<JobApplication, { id: string; taskId: string; body: { title?: string; completed?: boolean; dueDate?: string } }>({
      query: ({ id, taskId, body }) => ({ url: `/api/applications/${id}/tasks/${taskId}`, method: 'PATCH', body }),
      invalidatesTags: (_r, _e, { id }) => [{ type: 'Application', id }],
    }),

    deleteTask: builder.mutation<void, { id: string; taskId: string }>({
      query: ({ id, taskId }) => ({ url: `/api/applications/${id}/tasks/${taskId}`, method: 'DELETE' }),
      invalidatesTags: (_r, _e, { id }) => [{ type: 'Application', id }],
    }),

    // --- Contacts ---
    addContact: builder.mutation<JobApplication, { id: string; name: string; role?: string; email?: string; phone?: string; notes?: string }>({
      query: ({ id, ...body }) => ({ url: `/api/applications/${id}/contacts`, method: 'POST', body }),
      invalidatesTags: (_r, _e, { id }) => [{ type: 'Application', id }],
    }),

    deleteContact: builder.mutation<void, { id: string; contactId: string }>({
      query: ({ id, contactId }) => ({ url: `/api/applications/${id}/contacts/${contactId}`, method: 'DELETE' }),
      invalidatesTags: (_r, _e, { id }) => [{ type: 'Application', id }],
    }),

    // --- Interviews ---
    addInterview: builder.mutation<JobApplication, { id: string; title: string; date: string; type: string; notes?: string }>({
      query: ({ id, ...body }) => ({ url: `/api/applications/${id}/interviews`, method: 'POST', body }),
      invalidatesTags: (_r, _e, { id }) => [{ type: 'Application', id }],
    }),

    deleteInterview: builder.mutation<void, { id: string; interviewId: string }>({
      query: ({ id, interviewId }) => ({ url: `/api/applications/${id}/interviews/${interviewId}`, method: 'DELETE' }),
      invalidatesTags: (_r, _e, { id }) => [{ type: 'Application', id }],
    }),
  }),
});

export const {
  useGetApplicationsQuery,
  useCreateApplicationMutation,
  useUpdateApplicationMutation,
  useDeleteApplicationMutation,
  useMoveApplicationPhaseMutation,
  useAddTaskMutation,
  useUpdateTaskMutation,
  useDeleteTaskMutation,
  useAddContactMutation,
  useDeleteContactMutation,
  useAddInterviewMutation,
  useDeleteInterviewMutation,
} = api;
