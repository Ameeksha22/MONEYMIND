const AuthLayout = ({ children }) => {
  return <div className="flex justify-center pt-40">{children}</div>;
};
//this will wrap both of oour routes like signin and signup which was inside auth folder
export default AuthLayout;
