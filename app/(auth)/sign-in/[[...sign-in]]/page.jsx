import { SignIn } from "@clerk/nextjs";

export default function Page() {
  return <SignIn />;
}
//sign in page 
//public routes / private route  grp thhem together 
//catch al route -> optional route takes additional info [[...sign-in]]