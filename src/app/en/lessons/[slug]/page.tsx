import { LessonView, lessonMetadata, lessonStaticParams } from "@/views/lesson";

export const generateStaticParams = lessonStaticParams;

export async function generateMetadata(props: PageProps<"/en/lessons/[slug]">) {
  const { slug } = await props.params;
  return lessonMetadata("en", slug);
}

export default async function Page(props: PageProps<"/en/lessons/[slug]">) {
  const { slug } = await props.params;
  return <LessonView lang="en" slug={slug} />;
}
