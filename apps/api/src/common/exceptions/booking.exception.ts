import { HttpException, HttpStatus } from "@nestjs/common";

export class BookingException extends HttpException {
  constructor(message: string, status: HttpStatus = HttpStatus.BAD_REQUEST) {
    super({ error: message }, status);
  }
}
