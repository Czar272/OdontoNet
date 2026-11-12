const LoadingSpinner = () => {
  return (
    <div className="flex items-center justify-center py-10">
      <div className="h-9 w-9 animate-spin rounded-full border-[3px] border-line border-t-primary motion-reduce:animate-none" />
    </div>
  );
};

export default LoadingSpinner;
