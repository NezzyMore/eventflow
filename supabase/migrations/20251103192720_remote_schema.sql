drop extension if exists "pg_net";

drop policy "Allow users to update (cancel) their own pending bookings" on "public"."bookings";

drop policy "Allow organizers to insert events" on "public"."events";

drop policy "Allow organizers to update their own events" on "public"."events";

drop policy "Allow public read access to published events" on "public"."events";

drop policy "Allow organizers to insert ticket types for their events" on "public"."ticket_types";

drop policy "Allow organizers to read ticket types for their own events" on "public"."ticket_types";

drop policy "Allow public read access to ticket types of published events" on "public"."ticket_types";

alter table "public"."bookings" drop constraint "bookings_event_id_fkey";

alter table "public"."bookings" drop constraint "bookings_ticket_type_id_fkey";

alter table "public"."bookings" drop constraint "bookings_user_id_fkey";

alter table "public"."events" drop constraint "events_category_id_fkey";

alter table "public"."events" drop constraint "events_organizer_id_fkey";

alter table "public"."payments" drop constraint "payments_booking_id_fkey";

alter table "public"."payments" drop constraint "payments_user_id_fkey";

alter table "public"."ticket_types" drop constraint "ticket_types_event_id_fkey";

alter table "public"."bookings" alter column "currency" set data type public.currency using "currency"::text::public.currency;

alter table "public"."bookings" alter column "status" set default 'pending'::public.booking_status;

alter table "public"."bookings" alter column "status" set data type public.booking_status using "status"::text::public.booking_status;

alter table "public"."events" alter column "status" set default 'draft'::public.event_status;

alter table "public"."events" alter column "status" set data type public.event_status using "status"::text::public.event_status;

alter table "public"."payments" alter column "currency" set data type public.currency using "currency"::text::public.currency;

alter table "public"."payments" alter column "method" set data type public.payment_method using "method"::text::public.payment_method;

alter table "public"."payments" alter column "status" set default 'pending'::public.payment_status;

alter table "public"."payments" alter column "status" set data type public.payment_status using "status"::text::public.payment_status;

alter table "public"."profiles" alter column "role" set default 'attendee'::public.user_role;

alter table "public"."profiles" alter column "role" set data type public.user_role using "role"::text::public.user_role;

alter table "public"."ticket_types" alter column "currency" set data type public.currency using "currency"::text::public.currency;

alter table "public"."bookings" add constraint "bookings_event_id_fkey" FOREIGN KEY (event_id) REFERENCES public.events(id) not valid;

alter table "public"."bookings" validate constraint "bookings_event_id_fkey";

alter table "public"."bookings" add constraint "bookings_ticket_type_id_fkey" FOREIGN KEY (ticket_type_id) REFERENCES public.ticket_types(id) not valid;

alter table "public"."bookings" validate constraint "bookings_ticket_type_id_fkey";

alter table "public"."bookings" add constraint "bookings_user_id_fkey" FOREIGN KEY (user_id) REFERENCES public.profiles(id) not valid;

alter table "public"."bookings" validate constraint "bookings_user_id_fkey";

alter table "public"."events" add constraint "events_category_id_fkey" FOREIGN KEY (category_id) REFERENCES public.categories(id) not valid;

alter table "public"."events" validate constraint "events_category_id_fkey";

alter table "public"."events" add constraint "events_organizer_id_fkey" FOREIGN KEY (organizer_id) REFERENCES public.profiles(id) not valid;

alter table "public"."events" validate constraint "events_organizer_id_fkey";

alter table "public"."payments" add constraint "payments_booking_id_fkey" FOREIGN KEY (booking_id) REFERENCES public.bookings(id) not valid;

alter table "public"."payments" validate constraint "payments_booking_id_fkey";

alter table "public"."payments" add constraint "payments_user_id_fkey" FOREIGN KEY (user_id) REFERENCES public.profiles(id) not valid;

alter table "public"."payments" validate constraint "payments_user_id_fkey";

alter table "public"."ticket_types" add constraint "ticket_types_event_id_fkey" FOREIGN KEY (event_id) REFERENCES public.events(id) ON DELETE CASCADE not valid;

alter table "public"."ticket_types" validate constraint "ticket_types_event_id_fkey";


  create policy "Allow users to update (cancel) their own pending bookings"
  on "public"."bookings"
  as permissive
  for update
  to public
using (((auth.uid() = user_id) AND (status = 'pending'::public.booking_status)))
with check ((auth.uid() = user_id));



  create policy "Allow organizers to insert events"
  on "public"."events"
  as permissive
  for insert
  to public
with check (((auth.uid() = organizer_id) AND (( SELECT profiles.role
   FROM public.profiles
  WHERE (profiles.id = auth.uid())) = 'organizer'::public.user_role)));



  create policy "Allow organizers to update their own events"
  on "public"."events"
  as permissive
  for update
  to public
using ((auth.uid() = organizer_id))
with check (((auth.uid() = organizer_id) AND (( SELECT profiles.role
   FROM public.profiles
  WHERE (profiles.id = auth.uid())) = 'organizer'::public.user_role)));



  create policy "Allow public read access to published events"
  on "public"."events"
  as permissive
  for select
  to public
using ((status = 'published'::public.event_status));



  create policy "Allow organizers to insert ticket types for their events"
  on "public"."ticket_types"
  as permissive
  for insert
  to public
with check (((( SELECT profiles.role
   FROM public.profiles
  WHERE (profiles.id = auth.uid())) = 'organizer'::public.user_role) AND (EXISTS ( SELECT 1
   FROM public.events
  WHERE ((events.id = ticket_types.event_id) AND (events.organizer_id = auth.uid()))))));



  create policy "Allow organizers to read ticket types for their own events"
  on "public"."ticket_types"
  as permissive
  for select
  to public
using ((EXISTS ( SELECT 1
   FROM public.events
  WHERE ((events.id = ticket_types.event_id) AND (events.organizer_id = auth.uid())))));



  create policy "Allow public read access to ticket types of published events"
  on "public"."ticket_types"
  as permissive
  for select
  to public
using ((EXISTS ( SELECT 1
   FROM public.events
  WHERE ((events.id = ticket_types.event_id) AND (events.status = 'published'::public.event_status)))));



  create policy "insert_update_delete 1oj01fe_0"
  on "storage"."objects"
  as permissive
  for insert
  to authenticated
with check (((bucket_id = 'avatars'::text) AND ((storage.foldername(name))[1] = (auth.uid())::text)));



  create policy "insert_update_delete 1oj01fe_1"
  on "storage"."objects"
  as permissive
  for update
  to authenticated
using (((bucket_id = 'avatars'::text) AND ((storage.foldername(name))[1] = (auth.uid())::text)));



  create policy "insert_update_delete 1oj01fe_2"
  on "storage"."objects"
  as permissive
  for delete
  to authenticated
using (((bucket_id = 'avatars'::text) AND ((storage.foldername(name))[1] = (auth.uid())::text)));



  create policy "select cojoot_0"
  on "storage"."objects"
  as permissive
  for select
  to public
using ((bucket_id = 'event_images'::text));



  create policy "select_images 1oj01fe_0"
  on "storage"."objects"
  as permissive
  for select
  to public
using ((bucket_id = 'avatars'::text));



