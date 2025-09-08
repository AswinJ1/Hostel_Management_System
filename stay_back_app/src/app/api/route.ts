export async function GET(request: Request) {
    // const session = await getSession({ req: request })
    // if (!session) {
    //     return new Response("Unauthorized", { status: 401 })
    // }
    // return new Response("Hello, " + session.user.name)

     const data  ={id: 1, name: "john doe"}
     return  Response.json({data})

}