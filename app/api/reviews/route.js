import getReviews from "../../_lib/api";
export const dynamic = "force-dynamic";
export async function GET(){
  const reviews = await getReviews();
  return Response.json(reviews,{headers:{"Cache-Control":"public, s-maxage=3600, stale-while-revalidate=86400"}});
}
