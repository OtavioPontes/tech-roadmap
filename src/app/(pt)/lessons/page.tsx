import { LessonsView, lessonsMetadata } from "@/views/library";

export const metadata = lessonsMetadata("pt");

export default function Page() {
  return <LessonsView lang="pt" />;
}
