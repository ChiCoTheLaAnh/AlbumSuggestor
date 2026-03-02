import { loadStitchMockPage, type StitchMockKey } from "@/lib/stitch-mock";

type StitchMockPageProps = {
  page: StitchMockKey;
};

export default async function StitchMockPage({ page }: StitchMockPageProps) {
  const { bodyClassName, bodyHtml, inlineCss } = await loadStitchMockPage(page);

  return (
    <>
      {inlineCss ? <style dangerouslySetInnerHTML={{ __html: inlineCss }} /> : null}
      <div className={bodyClassName} dangerouslySetInnerHTML={{ __html: bodyHtml }} />
    </>
  );
}
