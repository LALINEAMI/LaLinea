export function GET(){
  return new Response(null,{status:307,headers:{Location:'/vip-club/index.html','Cache-Control':'no-store'}});
}
