import { currentUser } from "@clerk/nextjs/server";
import { db } from "./prisma";

export const checkUser = async () => {
  const user = await currentUser();

  if (!user) {// if user not exist return null
    return null;
  }

  try {//check inside db
    const loggedInUser = await db.user.findUnique({
      where: {
        clerkUserId: user.id,
      },
    });

    if (loggedInUser) {
      return loggedInUser;
    }
//if we dont hve a user thn  new user in out db
    const name = `${user.firstName} ${user.lastName}`;

    const newUser = await db.user.create({//this elps to create user inside  th db
      data: {
        clerkUserId: user.id,
        name,
        imageUrl: user.imageUrl,
        email: user.emailAddresses[0].emailAddress,
      },
    });

    return newUser;
  } catch (error) {//if error throw error msg
    console.log(error.message);
  }
};
