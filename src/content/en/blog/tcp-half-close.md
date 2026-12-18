---
title: "TCP Half-Close With a Python Example"
description: "Run a local Python example that sends a TCP FIN, reads a reply afterward, and follows both sides through a worked FIN and ACK trace."
date: "2026-12-18"
image: "https://czaixyl0esghkd4s.public.blob.vercel-storage.com/marketing/04f89eaee99e884eaa68c7d35b18c6600daca39d46eaf05b7200ea20e96c2f76.webp"
keywords:
  - "TCP half-close"
  - "TCP FIN"
  - "TCP connection termination"
  - "Python socket shutdown SHUT_WR"
  - "FIN-WAIT-2"
  - "CLOSE-WAIT"
---

A client sends four bytes, tells the server it’s done sending, and then reads a reply on the same connection. That’s a **TCP half-close**. A FIN marks the end of the client’s byte stream. The stream in the other direction stays open, giving the server time to send its reply. [RFC 9293 on half-closed connections](https://www.rfc-editor.org/rfc/rfc9293.html#section-3.6.1)

![A print shop worker passes a stack of paper through one hatch while the neighboring hatch is shut](https://czaixyl0esghkd4s.public.blob.vercel-storage.com/marketing/04f89eaee99e884eaa68c7d35b18c6600daca39d46eaf05b7200ea20e96c2f76.webp)

## Send a request and read the reply in Python

After sending `b"pear"`, the client calls `shutdown(socket.SHUT_WR)` to end its write side and keep its read side open. The server reads in a loop. Once the client’s FIN arrives and the server has read all the preceding bytes, the next `recv(4096)` returns `b""`. The empty result signals EOF (end of file) for that stream and tells the server when to send back the byte count. [Python socket reference](https://docs.python.org/3/library/socket.html#socket.socket.shutdown) · [Python socket programming guide](https://docs.python.org/3/howto/sockets.html#disconnecting)

The client and server run in one Python process on the loopback address `127.0.0.1`. Port `0` lets the operating system choose an available port. Save the code as `tcp_half_close.py` and run `python3 tcp_half_close.py`.

```python
import socket


def read_to_eof(peer: socket.socket) -> bytes:
    chunks = []
    while chunk := peer.recv(4096):
        chunks.append(chunk)
    return b"".join(chunks)


with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as listener:
    listener.settimeout(3)
    listener.bind(("127.0.0.1", 0))
    listener.listen(1)
    with socket.create_connection(listener.getsockname(), timeout=3) as client:
        server, _ = listener.accept()
        with server:
            server.settimeout(3)
            client.sendall(b"pear")
            client.shutdown(socket.SHUT_WR)

            request = read_to_eof(server)
            print(f"Server read {request!r}, then EOF")
            server.sendall(str(len(request)).encode("ascii") + b"\n")
            server.shutdown(socket.SHUT_WR)

            reply = read_to_eof(client)
            print(f"Client read {reply!r}, then EOF")
```

The program printed this output.

```text
Server read b'pear', then EOF
Client read b'4\n', then EOF
```

Because EOF marks the end of the request, the client can send just one request per connection. The reply is two bytes, the ASCII digit `4` and a newline. The server’s `SHUT_WR` ends the second stream, so the client reaches EOF after reading the reply. The `with` blocks close the Python sockets after the reads finish.

## Follow both FINs and their ACKs

The worked trace uses the bytes from the Python run and a possible segment order chosen for the exercise. Start with an established connection and choose 100 as the client’s next sequence number and 500 as the server’s. Each row focuses on the FIN and ACK flags. TCP can carry an ACK on a data segment or put a FIN on the segment with the last data bytes. [RFC 9293 on TCP closing](https://www.rfc-editor.org/rfc/rfc9293.html#section-3.6)

| Step | Direction | Flags | Seq | Ack | Payload | Sequence positions used |
| --- | --- | --- | ---: | ---: | --- | --- |
| 1 | Client → server | ACK | 100 | 500 | `b"pear"` | Client bytes 100–103 |
| 2 | Client → server | FIN, ACK | 104 | 500 | — | Client FIN 104 |
| 3 | Server → client | ACK | 500 | 105 | — | None |
| 4 | Server → client | ACK | 500 | 105 | `b"4\n"` | Server bytes 500–501 |
| 5 | Server → client | FIN, ACK | 502 | 105 | — | Server FIN 502 |
| 6 | Client → server | ACK | 105 | 503 | — | None |

Read each row using two counters. `Seq` belongs to the sender’s stream. Every row has the ACK flag set, so its `Ack` field gives the next expected sequence number in the opposite stream. Count one position per byte, one for FIN, and zero for the ACK flag. [RFC 9293 on sequence numbers](https://www.rfc-editor.org/rfc/rfc9293.html#section-3.4)

The client sends four bytes starting at 100, so its FIN takes position 104. The server acknowledges the bytes and the FIN together with `Ack=105` (`100 + 4 + 1`). The server’s pure ACK uses zero positions, so the reply still starts at `Seq=500`. The two reply bytes use 500 and 501, leaving 502 for the server’s FIN. The client acknowledges both the bytes and the FIN with `Ack=503` (`500 + 2 + 1`). For more practice with the two counters, see [TCP sequence and acknowledgment numbers](/blog/tcp-sequence-acknowledgment-numbers/).

The server enters **CLOSE-WAIT** when it receives the client’s FIN in step 2. Its application can still send the reply. The client enters **FIN-WAIT-2** when it receives the ACK in step 3 and waits for the server’s FIN. When the server sends its own FIN in step 5, it enters **LAST-ACK** and waits for the client’s ACK. The client acknowledges that FIN and enters **TIME-WAIT**, where it can acknowledge it again if the server retransmits it. Both streams have now ended. [RFC 9293 on the normal close sequence](https://www.rfc-editor.org/rfc/rfc9293.html#section-3.6)

## Try changing the exchange

Try the first change in Python and work out the other two from the table.

1. If you skip the client’s `shutdown(socket.SHUT_WR)`, which call waits for data or EOF, and does the program get to send a reply?
2. If the server sends its two reply bytes and its FIN in one segment starting at `Seq=500`, what position does the FIN use and what `Ack` does the client send?
3. The client shut down its write side in step 2. How can it still send the ACK in step 6?

### Answers

1. After reading `b"pear"`, the server’s next `recv(4096)` waits for more bytes or EOF. The three-second socket timeout raises `TimeoutError` before the program reaches the reply.
2. The FIN uses 502, after the two bytes at 500 and 501. The client sends `Ack=503`.
3. `SHUT_WR` stops the Python application from sending more data on that socket. The client’s TCP can still send ACKs. Its final pure ACK uses `Seq=105` and consumes zero sequence positions.

Calculate an ACK from memory before turning over the card. Recalling it again after a delay helps the rule stick. The 38-card English deck includes exercises on FIN and ACK arithmetic. [TCP sequence and acknowledgment number flashcards](/catalog/packages/tcp-sequence-acknowledgment-number-flashcards/)

*AI drafted and edited this article, ran the example with Python 3.14.7 on macOS 26.6.1 (arm64), and generated the cover illustration.*
