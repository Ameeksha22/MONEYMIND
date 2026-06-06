import { useState } from "react";
import { toast } from "sonner";

const useFetch = (cb) => {//cb-> callback..api call or create project call
  const [data, setData] = useState(undefined);
  const [loading, setLoading] = useState(null);
  const [error, setError] = useState(null);

  const fn = async (...args) => {
    //bfr fetching our api setload,seterr default value true and null
    setLoading(true);
    setError(null);

    try {
      const response = await cb(...args);
      setData(response);
      setError(null);
    } catch (error) {
      setError(error);
      toast.error(error.message);//toast popup..add toaster code from shadcn ui ..add toaster to a layout file..lib/layout/toaster.richcolors-> color popup
    } finally {
      setLoading(false);
    }
  };

  return { data, loading, error, fn, setData };
};

export default useFetch;
