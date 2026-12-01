import { LessonView, lessonMetadata, lessonStaticParams } from "@/views/lesson";

export const generateStaticParams = lessonStaticParams;

export async function generateMetadata(props: PageProps<"/lessons/[slug]">) {
  const { slug } = await props.params;
  return lessonMetadata("pt", slug);
}

export default async function Page(props: PageProps<"/lessons/[slug]">) {
  const { slug } = await props.params;
  return <LessonView lang="pt" slug={slug} />;
}
