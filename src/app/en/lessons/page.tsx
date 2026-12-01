import { LessonsView, lessonsMetadata } from "@/views/library";

export const metadata = lessonsMetadata("en");

export default function Page() {
  return <LessonsView lang="en" />;
}
