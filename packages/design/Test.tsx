import React from 'react';

const AppSvgIcon = ({ name }: { name: string }) => <svg><title>{name}</title></svg>;

export const Test = () => (
  <div>
    <AppSvgIcon name="lucide:home" />
    <AppSvgIcon name="custom:user" />
  </div>
);
