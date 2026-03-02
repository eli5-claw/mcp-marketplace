import { IsEmail, IsString, MinLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class LoginDto {
  @ApiProperty()
  @IsEmail()
  email: string;

  @ApiProperty()
  @IsString()
  @MinLength(6)
  password: string;
}

export class RegisterDto {
  @ApiProperty()
  @IsEmail()
  email: string;

  @ApiProperty()
  @IsString()
  @MinLength(6)
  password: string;

  @ApiProperty({ required: false })
  @IsString()
  name?: string;
}

export class ClerkAuthDto {
  @ApiProperty({ description: 'Clerk session token' })
  @IsString()
  token: string;
}

export class ApiKeyResponseDto {
  @ApiProperty()
  apiKey: string;

  @ApiProperty()
  message: string;
}

export class AuthResponseDto {
  @ApiProperty()
  accessToken: string;

  @ApiProperty()
  user: {
    id: string;
    email: string;
    name?: string;
    role: string;
  };
}
