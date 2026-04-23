import React from 'react';
import Button from './Button';

export default function PrimaryButton({ title, onPress, disabled, style }) {
  return (
    <Button
      title={title}
      onPress={onPress}
      disabled={disabled}
      style={style}
      variant="filled"
    />
  );
}
