import { MessageBody, SubscribeMessage, WebSocketGateway, WebSocketServer } from '@nestjs/websockets';
import { Server } from 'socket.io';

@WebSocketGateway({ cors: true })
export class MessagingGateway {
  @WebSocketServer()
  server!: Server;

  @SubscribeMessage('message.send')
  onMessage(@MessageBody() payload: { bookingId: string; message: string; senderUserId: string }) {
    this.server.to(payload.bookingId).emit('message.new', payload);
    return { ok: true };
  }

  @SubscribeMessage('typing')
  onTyping(@MessageBody() payload: { bookingId: string; userId: string }) {
    this.server.to(payload.bookingId).emit('typing', payload);
  }
}
