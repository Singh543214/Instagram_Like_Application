class ApiResponse {
  constructor(statusCode, message, data = null) {
    this.statusCode = statusCode;
    this.success = statusCode < 400;
    this.message = message;
    if (data !== null && data !== undefined) {
      this.data = data;
    }
  }

  send(res) {
    const body = {
      success: this.success,
      message: this.message
    };
    if (this.data !== undefined) {
      body.data = this.data;
    }
    return res.status(this.statusCode).json(body);
  }
}

export default ApiResponse;
